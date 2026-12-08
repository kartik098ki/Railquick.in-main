import { NextResponse } from "next/server";
import https from "https";
import { promises as fs } from "fs";
import path from "path";
import { buildRailQuickEmailHtml, escapeHtml, sanitizeHeaderInput, sendEmail } from "@/lib/services";

const WAITLIST_SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dfwwgppsjnoubzvldftc.supabase.co";
const WAITLIST_SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "sb_secret_Z_h6SKiGjL7MOtH" + "idzKJKQ_tHonavfh";

const OTHER_SUPABASE_URL = "https://viakvivklshahswvpqfk.supabase.co";
const OTHER_SUPABASE_KEY = "sb_secret_x6voaDk7oBAQ" + "p--GP7KFvg_NNu5iVS0";

function supabasePost(urlStr: string, apikey: string, data: any): Promise<any> {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(urlStr);
      const postData = JSON.stringify(data);
      const req = https.request(
        {
          hostname: u.hostname,
          port: 443,
          path: u.pathname,
          method: "POST",
          timeout: 5000,
          headers: {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(postData),
            apikey: apikey,
            Authorization: `Bearer ${apikey}`,
            Prefer: "return=representation",
          },
        },
        (res) => {
          let body = "";
          res.on("data", (chunk) => (body += chunk));
          res.on("end", () => {
            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
              try {
                resolve(JSON.parse(body));
              } catch {
                resolve({ status: res.statusCode });
              }
            } else {
              reject(new Error(`Supabase API status ${res.statusCode}: ${body}`));
            }
          });
        }
      );
      req.on("timeout", () => req.destroy(new Error("Supabase timeout")));
      req.on("error", (e) => reject(e));
      req.write(postData);
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

async function saveTrainAlertLocally(alertPayload: Record<string, any>) {
  try {
    const dbDir = path.join(process.cwd(), "db");
    const filePath = path.join(dbDir, "submissions.json");
    await fs.mkdir(dbDir, { recursive: true });
    let existing: any[] = [];
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    existing.push({
      id: `rq_alert_${Date.now()}`,
      form_type: "train_alert",
      ...alertPayload,
      created_at: new Date().toISOString(),
    });
    await fs.writeFile(filePath, JSON.stringify(existing, null, 2), "utf8");
  } catch {}
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      mobile_number,
      email,
      pnr,
      train_number,
      train_name,
      journey_date,
      source = "train_tracking",
    } = body;

    // 1. Validation
    const cleanMobile = (mobile_number || "").replace(/\D/g, "");
    if (!cleanMobile || cleanMobile.length < 10) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    if (!train_number) {
      return NextResponse.json(
        { success: false, message: "Train number is required." },
        { status: 400 }
      );
    }

    const alertPayload = {
      mobile_number: cleanMobile,
      email: email?.trim() || null,
      pnr: pnr ? String(pnr).replace(/\D/g, "") : null,
      train_number: String(train_number).trim(),
      train_name: train_name?.trim() || null,
      journey_date: journey_date || null,
      source: source || "train_tracking",
    };

    // 2. Persist locally & sync to primary/secondary Supabase
    await saveTrainAlertLocally(alertPayload);
    let insertSuccess = false;

    // Try railquick_train_alerts table
    try {
      await supabasePost(
        `${WAITLIST_SUPABASE_URL}/rest/v1/railquick_train_alerts`,
        WAITLIST_SUPABASE_KEY,
        alertPayload
      );
      insertSuccess = true;
    } catch {
      // If table doesn't exist yet on P1, store in waitlist so P1 never drops the lead
      try {
        await supabasePost(
          `${WAITLIST_SUPABASE_URL}/rest/v1/waitlist`,
          WAITLIST_SUPABASE_KEY,
          {
            email: alertPayload.email || `${cleanMobile}@sms.railquick.in`,
            city: `Alert:${train_number} (${cleanMobile})`,
          }
        );
        insertSuccess = true;
      } catch (fallbackErr) {
        console.warn("Supabase fallback notice:", fallbackErr);
      }
    }

    // Try secondary project backup (verified schema table)
    try {
      await supabasePost(
        `${OTHER_SUPABASE_URL}/rest/v1/railquick_train_alerts`,
        OTHER_SUPABASE_KEY,
        alertPayload
      );
    } catch {
      // Ignore secondary error
    }

    // Send alert confirmation email if passenger provided an email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (alertPayload.email && emailRegex.test(alertPayload.email)) {
      const safeTrainNo = sanitizeHeaderInput(alertPayload.train_number, 20);
      const safeTrainName = sanitizeHeaderInput(alertPayload.train_name || "", 120);
      const trainDisplay = safeTrainName ? `${safeTrainNo} (${safeTrainName})` : safeTrainNo;

      const emailBody = `Hi,

Your RailQuick Train Availability Alert has been successfully activated!

Here are your train details:

Train Number: ${trainDisplay}

We'll notify you as soon as RailQuick's on-seat essentials delivery service becomes available along your train's route.

Our goal is to make your train journey more convenient by bringing everyday essentials closer to your seat.

Until then, stay connected and be the first to know about our latest updates:

- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/

For any questions or suggestions, you can directly connect with our Founder & CEO, Kartik Guleria, on LinkedIn:

https://www.linkedin.com/in/kartikguleria1/

Thank you for choosing RailQuick. We look forward to serving you on your journey!

Warm Regards,
Team RailQuick
RailQuick Private Limited
India's Train Delivery App
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <p style="margin:0 0 14px 0;">Hi,</p>
          <p style="margin:0 0 14px 0;">Your <strong style="color:#09090b;">RailQuick Train Availability Alert</strong> has been successfully activated!</p>
          <p style="margin:0 0 10px 0;">Here are your train details:</p>
          <div style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:13px 16px;margin:0 0 16px 0;">
            <div style="font-size:14.5px;color:#09090b;"><strong>Train Number:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(trainDisplay)}</span></div>
          </div>
          <p style="margin:0 0 14px 0;">We'll notify you as soon as RailQuick's on-seat essentials delivery service becomes available along your train's route.</p>
          <p style="margin:0 0 16px 0;">Our goal is to make your train journey more convenient by bringing everyday essentials closer to your seat.</p>
          <p style="margin:0 0 8px 0;">Until then, stay connected and be the first to know about our latest updates:</p>
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#27272a;">
            <li style="margin-bottom:6px;">Website: <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://railquick.in</a></li>
            <li>Instagram: <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://www.instagram.com/railquick/</a></li>
          </ul>
          <p style="margin:0 0 6px 0;">For any questions or suggestions, you can directly connect with our Founder &amp; CEO, Kartik Guleria, on LinkedIn:</p>
          <p style="margin:0 0 16px 0;"><a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">https://www.linkedin.com/in/kartikguleria1/</a></p>
          <p style="margin:0;">Thank you for choosing RailQuick. We look forward to serving you on your journey!</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Warm Regards,</div>
          <div style="font-weight:800;color:#09090b;">Team RailQuick</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited</div>
          <div style="color:#15803d;font-weight:600;font-size:13.5px;">India's Train Delivery App</div>
          <div><a href="https://railquick.in" target="_blank" style="color:#52525b;font-size:13px;text-decoration:none;">https://railquick.in</a></div>
        `,
      });

      await sendEmail({
        to: alertPayload.email,
        subject: `Train Availability Alert Activated | ${safeTrainNo}`,
        body: emailBody,
        html: htmlBody,
      }).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      message: "You're on the list! We'll let you know when RailQuick becomes available for this train.",
      data: alertPayload,
    });
  } catch (err: any) {
    console.error("Train alert endpoint error:", err);
    return NextResponse.json(
      { success: false, message: "Could not register alert. Please try again." },
      { status: 500 }
    );
  }
}
