import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, escapeHtml, getSafeDbErrorMessage, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';
import { guardApiRequest } from '@/lib/apiSecurity';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'vendors', limitPerMinute: 20, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const {
      name,
      owner_name,
      shop_name,
      email,
      phone,
      mobile_number,
      whatsapp_number,
      vendor_type,
      city,
      location_details,
      categories,
      fssai_gstin,
      payout_details,
      language,
      partner_id,
      isIrctcTender,
    } = body;

    const contactName = owner_name || name || shop_name || "Vendor Partner";
    const rawPhone = String(mobile_number || phone || "").trim();
    const digitsOnly = rawPhone.replace(/\D/g, "");
    const contactPhone = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : rawPhone;
    const trimmedEmail = typeof email === "string" ? email.trim() : "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const hasRealEmail = emailRegex.test(trimmedEmail);
    const contactEmail = hasRealEmail ? trimmedEmail : contactPhone || "vendor";
    const generatedPartnerId = partner_id || `RQ-VND-${Date.now()}`;

    // Validation: At least a name/shop and a phone/mobile must be provided
    if (!contactName || !contactPhone) {
      return NextResponse.json(
        { success: false, message: 'Owner / Shop name and mobile number are required' },
        { status: 400 }
      );
    }

    // Insert into Supabase (populates full vendor_applications schema + backup)
    await insertSubmission({
      form_type: 'vendor',
      name: contactName,
      email: contactEmail,
      phone: contactPhone,
      city: city || location_details || '',
      is_irctc_tender: isIrctcTender ? "Yes" : "No",
      partner_id: generatedPartnerId,
      owner_name: owner_name || contactName,
      shop_name: shop_name || '',
      whatsapp_number: whatsapp_number || contactPhone,
      location_details: location_details || city || '',
      vendor_type: vendor_type || '',
      categories: categories || '',
      fssai_gstin: fssai_gstin || '',
      payout_details: payout_details || '',
      language: language || 'en',
      inquiry: `Shop: ${shop_name || 'N/A'}, Type: ${vendor_type || 'N/A'}, WhatsApp: ${whatsapp_number || 'N/A'}, Categories: ${categories || 'N/A'}, FSSAI: ${fssai_gstin || 'N/A'}, Payout: ${payout_details || 'N/A'}`,
    });

    // Send automatic confirmation + team inbox notification with rich branding
    const safeName = sanitizeHeaderInput(contactName, 120);
    const safeStore = sanitizeHeaderInput(shop_name || (hasRealEmail ? 'Your Store' : 'Partner Store'), 150);
    const safePartnerId = sanitizeHeaderInput(generatedPartnerId, 64);
    const safePhone = sanitizeHeaderInput(contactPhone, 30);
    const safeWhatsapp = sanitizeHeaderInput(whatsapp_number || contactPhone, 30);
    const safeCity = sanitizeHeaderInput(city || location_details || 'N/A', 120);
    const safeCategories = sanitizeHeaderInput(categories || 'N/A', 200);
    const safeFssai = sanitizeHeaderInput(fssai_gstin || 'N/A', 100);
    const safeType = sanitizeHeaderInput(vendor_type || 'N/A', 100);

    const adminEmailBody = `New Vendor Application on RailQuick

Application ID: ${safePartnerId}
Store: ${safeStore}
Owner: ${safeName}
Type: ${safeType}
Phone: ${safePhone}
WhatsApp: ${safeWhatsapp}
Email: ${hasRealEmail ? trimmedEmail : 'Not provided'}
City / Station: ${safeCity}
Categories: ${safeCategories}
FSSAI / GSTIN: ${safeFssai}
IRCTC Tender: ${isIrctcTender ? 'Yes' : 'No'}`;

    const adminHtmlBody = buildRailQuickEmailHtml({
      bodyHtml: `
        <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
          New Vendor Partner Lead
        </div>
        <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 14px 0;font-size:14px;line-height:1.7;">
          <div><strong style="color:#09090b;">Application ID:</strong> <span style="color:#15803d;font-weight:800;">${escapeHtml(safePartnerId)}</span></div>
          <div><strong style="color:#09090b;">Store Name:</strong> ${escapeHtml(safeStore)}</div>
          <div><strong style="color:#09090b;">Owner / Contact:</strong> ${escapeHtml(safeName)}</div>
          <div><strong style="color:#09090b;">Phone:</strong> <a href="tel:${escapeHtml(safePhone)}" style="color:#15803d;font-weight:700;text-decoration:none;">${escapeHtml(safePhone)}</a> &middot; <strong style="color:#09090b;">WhatsApp:</strong> ${escapeHtml(safeWhatsapp)}</div>
          <div><strong style="color:#09090b;">Email:</strong> ${hasRealEmail ? `<a href="mailto:${escapeHtml(trimmedEmail)}" style="color:#15803d;font-weight:600;text-decoration:none;">${escapeHtml(trimmedEmail)}</a>` : 'Not provided'}</div>
          <div><strong style="color:#09090b;">Station / City:</strong> ${escapeHtml(safeCity)}</div>
          <div><strong style="color:#09090b;">Vendor Type:</strong> ${escapeHtml(safeType)} &middot; <strong style="color:#09090b;">IRCTC Tender:</strong> ${isIrctcTender ? 'Yes' : 'No'}</div>
          <div><strong style="color:#09090b;">Categories:</strong> ${escapeHtml(safeCategories)}</div>
          <div><strong style="color:#09090b;">FSSAI / GSTIN:</strong> ${escapeHtml(safeFssai)}</div>
        </div>
      `,
      signoffHtml: `
        <div style="color:#52525b;font-size:13px;">Automated Alert · RailQuick Partner Desk · <a href="https://railquick.in/vendor" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/vendor</a></div>
      `,
    });

    const emailTasks: Promise<any>[] = [
      sendEmail({
        to: 'contact@railquick.in',
        subject: `[RailQuick Vendor] ${safeStore} (${safePartnerId})`,
        body: adminEmailBody,
        html: adminHtmlBody,
        replyTo: hasRealEmail ? trimmedEmail : undefined,
      }),
    ];

    if (hasRealEmail) {
      const emailBody = `Hi ${safeName},

Thank you for applying to become a part of RailQuick's Official Vendor Network!

We're excited about your interest in partnering with us.

Your application details have been successfully recorded:

Application ID: ${safePartnerId}
Store Name: ${safeStore}

Our onboarding manager will review your submitted details and contact you at ${safePhone} within 2 hours to discuss the next steps.

We're looking forward to exploring a potential partnership and building something valuable together.

Stay connected with us:

- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/

For partnership-related queries or direct communication with our Founder & CEO, Kartik Guleria, you can connect here:

https://www.linkedin.com/in/kartikguleria1/

Thank you for your interest in partnering with RailQuick!

Warm Regards,
RailQuick Partner Desk
RailQuick Private Limited
India's Train Delivery App
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <p style="margin:0 0 14px 0;">Hi ${escapeHtml(safeName)},</p>
          <p style="margin:0 0 14px 0;">Thank you for applying to become a part of <strong style="color:#09090b;">RailQuick's Official Vendor Network!</strong></p>
          <p style="margin:0 0 14px 0;">We're excited about your interest in partnering with us.</p>
          <p style="margin:0 0 10px 0;">Your application details have been successfully recorded:</p>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;">
            <div style="margin-bottom:6px;font-size:14px;"><strong style="color:#09090b;">Application ID:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(safePartnerId)}</span></div>
            <div style="font-size:14px;"><strong style="color:#09090b;">Store Name:</strong> ${escapeHtml(safeStore)}</div>
          </div>
          <p style="margin:0 0 14px 0;">Our onboarding manager will review your submitted details and contact you at <strong style="color:#09090b;">${escapeHtml(safePhone)} within 2 hours</strong> to discuss the next steps.</p>
          <p style="margin:0 0 16px 0;">We're looking forward to exploring a potential partnership and building something valuable together.</p>
          <p style="margin:0 0 8px 0;">Stay connected with us:</p>
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#27272a;">
            <li style="margin-bottom:6px;">Website: <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://railquick.in</a></li>
            <li>Instagram: <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://www.instagram.com/railquick/</a></li>
          </ul>
          <p style="margin:0 0 6px 0;">For partnership-related queries or direct communication with our Founder &amp; CEO, Kartik Guleria, you can connect here:</p>
          <p style="margin:0 0 16px 0;"><a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">https://www.linkedin.com/in/kartikguleria1/</a></p>
          <p style="margin:0;">Thank you for your interest in partnering with RailQuick!</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Warm Regards,</div>
          <div style="font-weight:800;color:#09090b;">RailQuick Partner Desk</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited</div>
          <div style="color:#15803d;font-weight:600;font-size:13.5px;">India's Train Delivery App</div>
          <div><a href="https://railquick.in" target="_blank" style="color:#52525b;font-size:13px;text-decoration:none;">https://railquick.in</a></div>
        `,
      });

      emailTasks.push(
        sendEmail({
          to: trimmedEmail,
          subject: "Welcome to RailQuick's Vendor Network | Application Received",
          body: emailBody,
          html: htmlBody,
          replyTo: 'contact@railquick.in',
        })
      );
    }

    await Promise.allSettled(emailTasks);

    return NextResponse.json({
      success: true,
      partner_id: generatedPartnerId,
      message: 'Vendor application registered successfully!',
    });

  } catch (error) {
    console.error('Vendor API error:', error);
    return NextResponse.json(
      { success: false, message: getSafeDbErrorMessage(error) },
      { status: 500 }
    );
  }
}
