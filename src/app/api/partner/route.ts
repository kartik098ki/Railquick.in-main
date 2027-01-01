import { NextRequest, NextResponse } from 'next/server';
import {
  buildRailQuickEmailHtml,
  escapeHtml,
  getSafeDbErrorMessage,
  insertSubmission,
  sanitizeHeaderInput,
  sendEmail,
} from '@/lib/services';
import { guardApiRequest } from '@/lib/apiSecurity';
import { parseEmailOrIndianPhone } from '@/lib/contactInput';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PARTNERSHIP_OPTIONS = [
  'List Brand / Sell Products',
  'App Sponsorship & Ads',
  'Both (List Products + App Ads)',
] as const;

function normalizePartnershipType(input: unknown): string {
  const raw = sanitizeHeaderInput(input, 80);
  const lower = raw.toLowerCase();
  if (!lower) return PARTNERSHIP_OPTIONS[0];
  if (lower.includes('both') || (lower.includes('list') && (lower.includes('sponsor') || lower.includes('ad')))) {
    return PARTNERSHIP_OPTIONS[2];
  }
  if (lower.includes('sponsor') || lower.includes('advert') || lower === 'ads' || lower === 'app ads') {
    return PARTNERSHIP_OPTIONS[1];
  }
  return PARTNERSHIP_OPTIONS[0];
}

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'partner', limitPerMinute: 20, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const partnershipType = normalizePartnershipType(body.partnershipType ?? body.partnership_type);
    const wantsListing = partnershipType !== PARTNERSHIP_OPTIONS[1];
    const wantsSponsorship = partnershipType !== PARTNERSHIP_OPTIONS[0];

    const brandName = sanitizeHeaderInput(body.brandName ?? body.brand_name, 140);
    const contactName = sanitizeHeaderInput(body.contactName ?? body.contact_name ?? body.name, 120);
    const designation = sanitizeHeaderInput(body.designation ?? body.role, 100);
    const rawPhone = String(body.phone ?? body.mobile ?? '').trim();
    const rawWhatsapp = String(body.whatsapp ?? body.whatsapp_number ?? '').trim();
    const rawEmail = sanitizeHeaderInput(body.email, 254);
    const city = sanitizeHeaderInput(body.city, 120);
    const websiteUrl = sanitizeHeaderInput(body.websiteUrl ?? body.website_url, 250);
    const categories = sanitizeHeaderInput(body.categories, 250);
    const targetStations = sanitizeHeaderInput(body.targetStations ?? body.target_stations ?? 'ANVT (Live Now)', 200);
    const packFormats = sanitizeHeaderInput(body.packFormats ?? body.pack_formats, 200);
    const adFormats = sanitizeHeaderInput(body.adFormats ?? body.ad_formats, 250);
    const monthlyCapacity = sanitizeHeaderInput(body.monthlyCapacity ?? body.monthly_capacity, 150);
    const gstin = sanitizeHeaderInput(body.gstin, 60);
    const notes = String(body.notes ?? body.description ?? '').trim().slice(0, 3000);

    const parsedPhone = parseEmailOrIndianPhone(rawPhone);
    if (!brandName || !contactName) {
      return NextResponse.json(
        { success: false, message: 'Brand name and contact person name are required.' },
        { status: 400 }
      );
    }
    if (!parsedPhone.isValid || !parsedPhone.isPhone) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit Indian mobile number.' },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid work email address.' },
        { status: 400 }
      );
    }
    if (!city || !categories) {
      return NextResponse.json(
        { success: false, message: 'City and brand/product categories are required.' },
        { status: 400 }
      );
    }

    const parsedWa = rawWhatsapp ? parseEmailOrIndianPhone(rawWhatsapp) : null;
    const whatsappClean = parsedWa?.isPhone ? parsedWa.tenDigitPhone : parsedPhone.tenDigitPhone;
    const partnerId = sanitizeHeaderInput(body.partner_id || `RQ-BRD-${Date.now()}`, 64);

    await insertSubmission({
      form_type: 'brand_partner',
      partner_id: partnerId,
      partnership_type: partnershipType,
      brand_name: brandName,
      name: contactName,
      designation,
      phone: parsedPhone.tenDigitPhone,
      whatsapp_number: whatsappClean,
      email: rawEmail,
      city,
      website_url: websiteUrl,
      categories,
      target_stations: targetStations,
      pack_formats: packFormats,
      ad_formats: adFormats,
      monthly_capacity: monthlyCapacity,
      gstin,
      inquiry: notes,
      source: 'partner_with_railquick',
    });

    const safeDisplayPhone = `+91${parsedPhone.tenDigitPhone}`;
    const safeDisplayWa = `+91${whatsappClean}`;
    const safeNotesHtml = notes ? escapeHtml(notes).replace(/\n/g, '<br/>') : '—';
    const adPlacementsDisplay = adFormats || (wantsSponsorship ? 'Open to RailQuick recommendations' : '');

    const adminEmailBody = `New Brand Partnership Submission on RailQuick

Partner ID: ${partnerId}
Partnership Type: ${partnershipType}
Brand Name: ${brandName}
Contact Person: ${contactName}${designation ? ` (${designation})` : ''}
Mobile: ${safeDisplayPhone}
WhatsApp: ${safeDisplayWa}
Work Email: ${rawEmail}
City / HQ: ${city}
Website / Link: ${websiteUrl || 'Not provided'}
Categories: ${categories}
Target Stations / Corridors: ${targetStations}
${wantsListing || packFormats ? `Pack Formats: ${packFormats || 'Not specified'}\n` : ''}${wantsSponsorship || adFormats ? `App Ad / Sponsorship Placements: ${adPlacementsDisplay}\n` : ''}Readiness / Scale: ${monthlyCapacity || 'Not specified'}
GSTIN / FSSAI: ${gstin || 'Not provided'}

Notes / Brief:
${notes || '—'}`;

    const adminHtmlBody = buildRailQuickEmailHtml({
      bodyHtml: `
        <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
          ${escapeHtml(partnershipType)}
        </div>
        <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 14px 0;font-size:14px;line-height:1.7;">
          <div><strong style="color:#09090b;">Partner ID:</strong> <span style="color:#15803d;font-weight:800;">${escapeHtml(partnerId)}</span></div>
          <div><strong style="color:#09090b;">Partnership Type:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(partnershipType)}</span></div>
          <div><strong style="color:#09090b;">Brand Name:</strong> ${escapeHtml(brandName)}</div>
          <div><strong style="color:#09090b;">Contact:</strong> ${escapeHtml(contactName)}${designation ? ` (${escapeHtml(designation)})` : ''}</div>
          <div><strong style="color:#09090b;">Call / Mobile:</strong> <a href="tel:${escapeHtml(parsedPhone.tenDigitPhone)}" style="color:#15803d;font-weight:700;text-decoration:none;">${escapeHtml(safeDisplayPhone)}</a> &middot; <strong style="color:#09090b;">WhatsApp:</strong> ${escapeHtml(safeDisplayWa)}</div>
          <div><strong style="color:#09090b;">Email:</strong> <a href="mailto:${escapeHtml(rawEmail)}" style="color:#15803d;font-weight:600;text-decoration:none;">${escapeHtml(rawEmail)}</a></div>
          <div><strong style="color:#09090b;">City / HQ:</strong> ${escapeHtml(city)}</div>
          <div><strong style="color:#09090b;">Website:</strong> ${websiteUrl ? escapeHtml(websiteUrl) : 'Not provided'}</div>
          <div><strong style="color:#09090b;">Categories:</strong> ${escapeHtml(categories)}</div>
          <div><strong style="color:#09090b;">Target Stations:</strong> ${escapeHtml(targetStations)}</div>
          ${wantsListing || packFormats ? `<div><strong style="color:#09090b;">Pack Formats:</strong> ${packFormats ? escapeHtml(packFormats) : 'Not specified'}</div>` : ''}
          ${wantsSponsorship || adFormats ? `<div><strong style="color:#09090b;">Ad Placements:</strong> ${escapeHtml(adPlacementsDisplay)}</div>` : ''}
          <div><strong style="color:#09090b;">Readiness / Scale:</strong> ${monthlyCapacity ? escapeHtml(monthlyCapacity) : 'Not specified'}</div>
          <div><strong style="color:#09090b;">GSTIN / FSSAI:</strong> ${gstin ? escapeHtml(gstin) : 'Not provided'}</div>
        </div>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;font-size:13.5px;color:#0f172a;line-height:1.6;">
          <strong>Products / Campaign Brief:</strong><br/>${safeNotesHtml}
        </div>
      `,
      signoffHtml: `
        <div style="color:#52525b;font-size:13px;">Automated Alert &middot; Partner with RailQuick &middot; <a href="https://railquick.in/partner" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/partner</a></div>
      `,
    });

    const goalIntro =
      partnershipType === PARTNERSHIP_OPTIONS[1]
        ? `sponsor & run app ads for ${brandName}`
        : partnershipType === PARTNERSHIP_OPTIONS[2]
        ? `onboard & advertise ${brandName}`
        : `onboard ${brandName}`;

    const nextStepLine =
      partnershipType === PARTNERSHIP_OPTIONS[1]
        ? `Our partnerships team will call you on ${safeDisplayPhone} shortly to share sponsorship slots, RailQuick App ad placements, and reach numbers across Indian Railways passengers.`
        : partnershipType === PARTNERSHIP_OPTIONS[2]
        ? `Our partnerships team will call you on ${safeDisplayPhone} shortly to finalize both your SKU onboarding and high-visibility in-app sponsorship campaigns for train passengers.`
        : `Our partnerships team will call you on ${safeDisplayPhone} shortly to discuss SKU selection, cold-chain / dry-stock placement, and onboard your products directly for Indian Railways passengers.`;

    const brandBody = `Hi ${contactName},

Thank you for connecting with RailQuick to ${goalIntro}!

We have received your partnership details:
Partner ID: ${partnerId}
Partnership Type: ${partnershipType}
Brand: ${brandName}
Categories: ${categories}
Target Stations: ${targetStations}${adPlacementsDisplay ? `\nAd Placements: ${adPlacementsDisplay}` : ''}

${nextStepLine}

Connect with our Founder & CEO, Kartik Guleria:
https://www.linkedin.com/in/kartikguleria1/

Warm Regards,
RailQuick Partnerships Team
https://railquick.in`;

    const brandHtml = buildRailQuickEmailHtml({
      bodyHtml: `
        <p style="margin:0 0 14px 0;">Hi ${escapeHtml(contactName)},</p>
        <p style="margin:0 0 14px 0;">Thank you for reaching out to ${escapeHtml(goalIntro)} on <strong style="color:#09090b;">RailQuick</strong>!</p>
        <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;font-size:14px;line-height:1.65;">
          <div><strong style="color:#09090b;">Reference ID:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(partnerId)}</span></div>
          <div><strong style="color:#09090b;">Partnership Type:</strong> ${escapeHtml(partnershipType)}</div>
          <div><strong style="color:#09090b;">Brand:</strong> ${escapeHtml(brandName)}</div>
          <div><strong style="color:#09090b;">Categories:</strong> ${escapeHtml(categories)}</div>
          <div><strong style="color:#09090b;">Rollout Focus:</strong> ${escapeHtml(targetStations)}</div>
          ${adPlacementsDisplay ? `<div><strong style="color:#09090b;">Ad Placements:</strong> ${escapeHtml(adPlacementsDisplay)}</div>` : ''}
        </div>
        <p style="margin:0 0 14px 0;">${escapeHtml(nextStepLine)}</p>
        <p style="margin:0;">Looking forward to putting <strong style="color:#09090b;">${escapeHtml(brandName)}</strong> in front of train passengers across India.</p>
      `,
      signoffHtml: `
        <div style="margin-bottom:4px;">Warm Regards,</div>
        <div style="font-weight:800;color:#09090b;">RailQuick Partnerships Team</div>
        <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited &middot; <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in</a></div>
      `,
    });

    await Promise.allSettled([
      sendEmail({
        to: 'contact@railquick.in',
        subject: `[RailQuick Brand Partner] ${brandName} — ${partnershipType} (${partnerId})`,
        body: adminEmailBody,
        html: adminHtmlBody,
        replyTo: rawEmail,
      }),
      sendEmail({
        to: rawEmail,
        subject: `We Received Your ${partnershipType} Request | RailQuick`,
        body: brandBody,
        html: brandHtml,
        replyTo: 'contact@railquick.in',
      }),
    ]);

    return NextResponse.json({
      success: true,
      partner_id: partnerId,
      message: 'Brand partnership details submitted successfully!',
    });
  } catch (error) {
    console.error('Brand partner API error:', error);
    return NextResponse.json(
      { success: false, message: getSafeDbErrorMessage(error) },
      { status: 500 }
    );
  }
}
