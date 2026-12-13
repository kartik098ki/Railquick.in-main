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

    // Send automatic confirmation email when partner supplies a valid email address
    if (hasRealEmail) {
      const safeName = sanitizeHeaderInput(contactName, 120);
      const safeStore = sanitizeHeaderInput(shop_name || 'Your Store', 150);
      const safePartnerId = sanitizeHeaderInput(generatedPartnerId, 64);
      const safePhone = sanitizeHeaderInput(contactPhone, 30);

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

      await Promise.allSettled([
        sendEmail({
          to: trimmedEmail,
          subject: "Welcome to RailQuick's Vendor Network | Application Received",
          body: emailBody,
          html: htmlBody,
        }),
        sendEmail({
          to: 'contact@railquick.in',
          subject: `[RailQuick Vendor] ${safeStore} (${safePartnerId})`,
          body: `New Vendor Application on RailQuick\n\nApplication ID: ${safePartnerId}\nStore: ${safeStore}\nOwner: ${safeName}\nPhone: ${safePhone}\nEmail: ${trimmedEmail}\nCity: ${city || location_details || 'N/A'}\nCategories: ${categories || 'N/A'}`,
        }),
      ]);
    } else {
      const safeName = sanitizeHeaderInput(contactName, 120);
      const safeStore = sanitizeHeaderInput(shop_name || 'Partner Store', 150);
      const safePartnerId = sanitizeHeaderInput(generatedPartnerId, 64);
      const safePhone = sanitizeHeaderInput(contactPhone, 30);
      await sendEmail({
        to: 'contact@railquick.in',
        subject: `[RailQuick Vendor] ${safeStore} (${safePartnerId})`,
        body: `New Vendor Application on RailQuick\n\nApplication ID: ${safePartnerId}\nStore: ${safeStore}\nOwner: ${safeName}\nPhone: ${safePhone}\nCity: ${city || location_details || 'N/A'}\nCategories: ${categories || 'N/A'}`,
      }).catch(() => {});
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
