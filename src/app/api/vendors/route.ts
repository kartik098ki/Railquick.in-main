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

    // Send confirmation email directly to vendor when email was provided
    // (All vendor leads persist in Supabase; admin alerts are not sent to Kartik's inbox)
    const safeName = sanitizeHeaderInput(contactName, 120);
    const safeStore = sanitizeHeaderInput(shop_name || (hasRealEmail ? 'Your Store' : 'Partner Store'), 150);
    const safePartnerId = sanitizeHeaderInput(generatedPartnerId, 64);
    const safePhone = sanitizeHeaderInput(contactPhone, 30);
    const safeWhatsapp = sanitizeHeaderInput(whatsapp_number || contactPhone, 30);
    const safeCity = sanitizeHeaderInput(city || location_details || 'Not specified', 120);
    const safeCategories = sanitizeHeaderInput(categories || 'General Essentials', 200);
    const safeFssai = sanitizeHeaderInput(fssai_gstin || '', 100);
    const safeType = sanitizeHeaderInput(vendor_type || 'Station / Train Vendor', 100);

    if (hasRealEmail) {
      const emailBody = `Hi ${safeName},

Thank you for applying to become a part of RailQuick's Official Vendor Network!

Your submitted application summary:
Application ID: ${safePartnerId}
Store / Brand Name: ${safeStore}
Owner / Contact: ${safeName}
Vendor Category: ${safeType}
Station / City: ${safeCity}
Mobile: +91${safePhone}${safeWhatsapp !== safePhone ? ` | WhatsApp: +91${safeWhatsapp}` : ''}
Categories Supplied: ${safeCategories}
IRCTC / Official Tender: ${isIrctcTender ? 'Yes' : 'No'}${safeFssai ? `\nFSSAI / GSTIN: ${safeFssai}` : ''}

Our onboarding manager will review your submitted details and contact you at +91${safePhone} within 2 hours to discuss the next steps.

Stay connected with us:
- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/
- Founder LinkedIn: https://www.linkedin.com/in/kartikguleria1/

Warm Regards,
RailQuick Partner Desk
RailQuick Private Limited
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            Official Vendor Application &middot; Confirmed
          </div>
          <p style="margin:0 0 12px 0;">Hi <strong style="color:#09090b;">${escapeHtml(safeName)}</strong>,</p>
          <p style="margin:0 0 14px 0;">Thank you for applying to join <strong style="color:#09090b;">RailQuick&apos;s Official Vendor Network</strong>! Here is a copy of the details you submitted:</p>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;font-size:14px;line-height:1.7;">
            <div><strong style="color:#09090b;">Application ID:</strong> <span style="color:#15803d;font-weight:800;">${escapeHtml(safePartnerId)}</span></div>
            <div><strong style="color:#09090b;">Store / Brand Name:</strong> ${escapeHtml(safeStore)}</div>
            <div><strong style="color:#09090b;">Owner / Contact:</strong> ${escapeHtml(safeName)}</div>
            <div><strong style="color:#09090b;">Vendor Type:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(safeType)}</span></div>
            <div><strong style="color:#09090b;">Station / City:</strong> ${escapeHtml(safeCity)}</div>
            <div><strong style="color:#09090b;">Mobile:</strong> <a href="tel:${escapeHtml(safePhone)}" style="color:#15803d;font-weight:700;text-decoration:none;">+91${escapeHtml(safePhone)}</a>${safeWhatsapp !== safePhone ? ` &middot; <strong style="color:#09090b;">WhatsApp:</strong> +91${escapeHtml(safeWhatsapp)}` : ''}</div>
            <div><strong style="color:#09090b;">Categories:</strong> ${escapeHtml(safeCategories)}</div>
            <div><strong style="color:#09090b;">IRCTC Tender:</strong> ${isIrctcTender ? 'Yes' : 'No'}</div>
            ${safeFssai ? `<div><strong style="color:#09090b;">FSSAI / GSTIN:</strong> ${escapeHtml(safeFssai)}</div>` : ''}
          </div>
          <p style="margin:0 0 12px 0;">Our onboarding manager will review your submitted details and contact you on <strong style="color:#09090b;">+91${escapeHtml(safePhone)} within 2 hours</strong> to finalize next steps.</p>
          <p style="margin:0;">We look forward to growing your orders across train travelers.</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Warm Regards,</div>
          <div style="font-weight:800;color:#09090b;">RailQuick Partner Desk</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited &middot; <a href="https://railquick.in/vendor" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/vendor</a></div>
        `,
      });

      await sendEmail({
        to: trimmedEmail,
        subject: `Vendor Application Confirmed (${safePartnerId}) | RailQuick`,
        body: emailBody,
        html: htmlBody,
        replyTo: 'contact@railquick.in',
      });
    }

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
