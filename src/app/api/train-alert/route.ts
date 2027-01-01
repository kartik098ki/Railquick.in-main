import { NextResponse } from "next/server";
import {
  buildRailQuickEmailHtml,
  escapeHtml,
  getPrimarySupabaseConfig,
  getSecondarySupabaseConfig,
  sanitizeHeaderInput,
  sendEmail,
  supabasePostRequest,
} from "@/lib/services";
import { guardApiRequest } from "@/lib/apiSecurity";

async function saveTrainAlertLocally(alertPayload: Record<string, any>) {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    if (typeof process === "undefined" || typeof process.cwd !== "function") return;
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

function toIsoPostgresDate(raw: unknown): string | null {
  const s = String(raw || "").trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ddmmyyyy = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (ddmmyyyy) return `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10);
  }
  return null;
}

export async function POST(request: Request) {
  const denied = guardApiRequest(request, { scope: "train-alert", limitPerMinute: 12, requireJsonPost: true });
  if (denied) return denied;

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

    // 1. Validation — normalize +91 / 0 prefixed Indian mobile numbers cleanly to 10 digits for exact DB searchability
    const rawDigits = String(mobile_number || "").replace(/\D/g, "");
    const cleanMobile =
      (rawDigits.length === 11 && rawDigits.startsWith("0")) ||
      (rawDigits.length === 12 && rawDigits.startsWith("91"))
        ? rawDigits.slice(-10)
        : rawDigits;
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
      journey_date: toIsoPostgresDate(journey_date),
      source: source || "train_tracking",
    };

    // 2. Persist locally & sync to primary/secondary Supabase
    await saveTrainAlertLocally(alertPayload);
    const p1 = getPrimarySupabaseConfig();
    const p2 = getSecondarySupabaseConfig();
    if (!p1.key && !p2.key) {
      return NextResponse.json(
        {
          success: false,
          message: "Database service keys (SUPABASE_SERVICE_ROLE_KEY) are not configured on the server yet.",
        },
        { status: 500 }
      );
    }
    let insertSuccess = false;

    // Try railquick_train_alerts table
    try {
      await supabasePostRequest(
        `${p1.url}/rest/v1/railquick_train_alerts`,
        p1.key,
        alertPayload
      );
      insertSuccess = true;
    } catch {
      // If table doesn't exist yet on P1, store in waitlist so P1 never drops the lead
      try {
        await supabasePostRequest(
          `${p1.url}/rest/v1/waitlist`,
          p1.key,
          {
            email: alertPayload.email || cleanMobile,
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
      await supabasePostRequest(
        `${p2.url}/rest/v1/railquick_train_alerts`,
        p2.key,
        alertPayload
      );
      insertSuccess = true;
    } catch (secErr) {
      console.warn("Secondary Supabase train alert notice:", secErr);
    }

    if (!insertSuccess) {
      return NextResponse.json(
        { success: false, message: "Could not save your train alert to database. Please try again." },
        { status: 500 }
      );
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
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            Train Availability Alert &middot; Activated
          </div>
          <p style="margin:0 0 12px 0;">Hi,</p>
          <p style="margin:0 0 14px 0;">Your <strong style="color:#09090b;">RailQuick Train Availability Alert</strong> has been activated with the following details:</p>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;font-size:14px;line-height:1.7;">
            <div><strong style="color:#09090b;">Train Number:</strong> <span style="color:#15803d;font-weight:800;">${escapeHtml(trainDisplay)}</span></div>
            ${alertPayload.pnr ? `<div><strong style="color:#09090b;">PNR:</strong> ${escapeHtml(alertPayload.pnr)}</div>` : ''}
            ${alertPayload.journey_date ? `<div><strong style="color:#09090b;">Journey Date:</strong> ${escapeHtml(alertPayload.journey_date)}</div>` : ''}
            <div><strong style="color:#09090b;">Alert Mobile:</strong> +91${escapeHtml(cleanMobile)}</div>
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
        replyTo: 'contact@railquick.in',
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
