import { getRuntimeEnv } from '@/lib/runtimeEnv';

const SUPABASE_TIMEOUT_MS = 5500;
const RESEND_TIMEOUT_MS = 6000;

export function getPrimarySupabaseConfig() {
  return {
    url: getRuntimeEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://dfwwgppsjnoubzvldftc.supabase.co'),
    key: getRuntimeEnv('SUPABASE_SERVICE_ROLE_KEY'),
  };
}

export function getSecondarySupabaseConfig() {
  return {
    url: getRuntimeEnv('SECONDARY_SUPABASE_URL', 'https://viakvivklshahswvpqfk.supabase.co'),
    key: getRuntimeEnv('SECONDARY_SUPABASE_SERVICE_ROLE_KEY'),
  };
}

function getResendApiKey(): string {
  return getRuntimeEnv('RESEND_API_KEY');
}

async function saveLocally(record: Record<string, any>): Promise<boolean> {
  try {
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    if (typeof process === 'undefined' || typeof process.cwd !== 'function') return false;
    const dbDir = path.join(process.cwd(), 'db');
    const filePath = path.join(dbDir, 'submissions.json');
    await fs.mkdir(dbDir, { recursive: true });

    let existing: any[] = [];
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }

    existing.push({
      id: `rq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      ...record,
      created_at: new Date().toISOString(),
    });

    await fs.writeFile(filePath, JSON.stringify(existing, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.warn('Local fallback store skipped:', err);
    return false;
  }
}

export async function supabasePostRequest(
  urlStr: string,
  apikey: string,
  data: any,
  timeoutMs = SUPABASE_TIMEOUT_MS
): Promise<any> {
  if (!apikey) {
    throw new Error('Supabase service key not configured');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(urlStr, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': apikey,
        'Authorization': `Bearer ${apikey}`,
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    const body = await res.text();
    if (res.ok) {
      try {
        return JSON.parse(body);
      } catch {
        return { status: res.status };
      }
    }
    throw new Error(`Supabase API status ${res.status}: ${body}`);
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('Supabase request timeout');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function supabasePatchRequest(
  urlStr: string,
  apikey: string,
  data: any,
  timeoutMs = SUPABASE_TIMEOUT_MS
): Promise<boolean> {
  if (!apikey) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(urlStr, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'apikey': apikey,
        'Authorization': `Bearer ${apikey}`,
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export interface SubmissionPayload {
  form_type: 'waitlist' | 'contact' | 'hiring' | 'vendor' | 'brand_partner';
  name: string;
  email: string;
  phone?: string;
  linkedin?: string;
  reason?: string;
  journey?: string;
  inquiry?: string;
  city?: string;
  is_irctc_tender?: string;
  partner_id?: string;
  owner_name?: string;
  shop_name?: string;
  whatsapp_number?: string;
  location_details?: string;
  vendor_type?: string;
  categories?: string;
  fssai_gstin?: string;
  payout_details?: string;
  language?: string;
  brand_name?: string;
  partnership_type?: string;
  designation?: string;
  website_url?: string;
  target_stations?: string;
  pack_formats?: string;
  ad_formats?: string;
  monthly_capacity?: string;
  gstin?: string;
  source?: string;
}

export async function insertSubmission(payload: SubmissionPayload) {
  // Always persist locally first for fast, zero-failure reliability (prevents "No database" errors)
  const localSaved = await saveLocally(payload);

  const p1 = getPrimarySupabaseConfig();
  const p2 = getSecondarySupabaseConfig();

  if (!p1.key && !p2.key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY not configured in runtime environment');
  }

  if (payload.form_type === 'waitlist') {
    const primaryUrl = `${p1.url}/rest/v1/waitlist`;
    const primaryData = { email: payload.email, city: payload.city || '' };

    const secondaryUrl = `${p2.url}/rest/v1/waitlist`;
    const secondaryData = { email: payload.email };

    const results = await Promise.allSettled([
      supabasePostRequest(primaryUrl, p1.key, primaryData),
      supabasePostRequest(secondaryUrl, p2.key, secondaryData),
    ]);

    results.forEach((res, idx) => {
      if (res.status === 'rejected' && !res.reason?.message?.includes('23505') && !res.reason?.message?.includes('duplicate key')) {
        console.warn(`[Supabase waitlist P${idx + 1} notice]:`, res.reason?.message || res.reason);
      }
    });

    const anySuccess = results.some(r => r.status === 'fulfilled');
    const isDuplicate = results.some(
      r => r.status === 'rejected' && (r.reason?.message?.includes('23505') || r.reason?.message?.includes('duplicate key'))
    );

    if (isDuplicate) {
      const encodedEmail = encodeURIComponent(payload.email);
      const nowIso = new Date().toISOString();
      await Promise.allSettled([
        supabasePatchRequest(
          `${primaryUrl}?email=eq.${encodedEmail}`,
          p1.key,
          payload.city ? { city: payload.city, created_at: nowIso } : { created_at: nowIso }
        ),
        supabasePatchRequest(
          `${secondaryUrl}?email=eq.${encodedEmail}`,
          p2.key,
          { created_at: nowIso }
        ),
      ]);
      return { success: true, duplicate: true };
    }

    if (anySuccess) {
      return { success: true, duplicate: false };
    }

    const firstErr = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
    console.error('[Supabase waitlist insert failure]:', firstErr?.reason, { localSaved });
    throw firstErr?.reason || new Error('Waitlist insertion failed');

  } else if (payload.form_type === 'contact') {
    const contactData = {
      name: payload.name || '',
      email: payload.email,
      message: payload.reason || payload.inquiry || '',
    };

    const results = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/contact_messages`, p1.key, contactData),
      supabasePostRequest(`${p2.url}/rest/v1/contact_messages`, p2.key, contactData),
    ]);

    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        console.warn(`[Supabase contact P${idx + 1} notice]:`, res.reason?.message || res.reason);
      }
    });

    const anySuccess = results.some(r => r.status === 'fulfilled');
    if (anySuccess) return { success: true };

    const firstErr = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
    console.error('[Supabase contact insert failure]:', firstErr?.reason, { localSaved });
    throw firstErr?.reason || new Error('Contact form insertion failed');

  } else if (payload.form_type === 'hiring') {
    const hiringData = {
      full_name: payload.name || '',
      email: payload.email,
      phone: payload.phone || '',
      role: payload.inquiry || '',
      linkedin: payload.linkedin || '',
      why_railquick: payload.reason || '',
      journey: payload.journey || '',
    };

    const results = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/job_applications`, p1.key, hiringData),
      supabasePostRequest(`${p2.url}/rest/v1/job_applications`, p2.key, hiringData),
    ]);

    // If Primary job_applications failed (e.g. schema drift), mirror to Primary contact_messages as safety net
    if (results[0].status === 'rejected') {
      console.warn('[Supabase hiring P1 job_applications notice]:', results[0].reason?.message || results[0].reason);
      const fallbackContact = {
        name: payload.name || 'Hiring Candidate',
        email: payload.email,
        message: `[JOB APPLICATION] Role: ${payload.inquiry || 'Developer'}, Phone: ${payload.phone || 'N/A'}, LinkedIn: ${payload.linkedin || 'N/A'}, Reason: ${payload.reason || 'N/A'}`,
      };
      const fb = await supabasePostRequest(`${p1.url}/rest/v1/contact_messages`, p1.key, fallbackContact).catch(() => null);
      if (fb) return { success: true };
    }
    if (results[1].status === 'rejected') {
      console.warn('[Supabase hiring P2 notice]:', results[1].reason?.message || results[1].reason);
    }

    const anySuccess = results.some(r => r.status === 'fulfilled');
    if (anySuccess) return { success: true };

    const firstErr = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
    console.error('[Supabase hiring insert failure]:', firstErr?.reason, { localSaved });
    throw firstErr?.reason || new Error('Hiring form insertion failed');

  } else if (payload.form_type === 'vendor') {
    const fullVendorData = {
      partner_id: payload.partner_id || `RQ-VND-${Date.now()}`,
      name: payload.name || 'Vendor Applicant',
      owner_name: payload.owner_name || payload.name || '',
      shop_name: payload.shop_name || '',
      email: payload.email,
      phone: payload.phone || '',
      whatsapp_number: payload.whatsapp_number || payload.phone || '',
      city: payload.city || '',
      location_details: payload.location_details || payload.city || '',
      vendor_type: payload.vendor_type || '',
      categories: payload.categories || '',
      fssai_gstin: payload.fssai_gstin || '',
      payout_details: payload.payout_details || '',
      is_irctc_tender: payload.is_irctc_tender || 'No',
      details: payload.inquiry || payload.reason || '',
      language: payload.language || 'en',
      status: 'pending',
    };

    const results = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/vendor_applications`, p1.key, fullVendorData),
      supabasePostRequest(`${p2.url}/rest/v1/vendor_applications`, p2.key, fullVendorData),
    ]);

    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        console.warn(`[Supabase vendor P${idx + 1} notice]:`, res.reason?.message || res.reason);
      }
    });

    const anySuccess = results.some(r => r.status === 'fulfilled');
    if (anySuccess) return { success: true };

    const fallbackData = {
      name: payload.name || 'Vendor Applicant',
      email: payload.email,
      message: `[VENDOR/PARTNER APPLICATION] Phone: ${payload.phone || 'N/A'}, City: ${payload.city || 'N/A'}, IRCTC Tender: ${payload.is_irctc_tender || 'No'}, Details: ${payload.inquiry || payload.reason || ''}`
    };

    const fallbackResults = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/contact_messages`, p1.key, fallbackData),
      supabasePostRequest(`${p2.url}/rest/v1/contact_messages`, p2.key, fallbackData),
    ]);

    if (fallbackResults.some(r => r.status === 'fulfilled')) {
      return { success: true };
    }

    const firstErr = results.find(r => r.status === 'rejected') as PromiseRejectedResult;
    console.error('[Supabase vendor insert failure]:', firstErr?.reason, { localSaved });
    throw firstErr?.reason || new Error('Vendor application insertion failed');
  } else if (payload.form_type === 'brand_partner') {
    const partnershipType = payload.partnership_type || 'List Brand / Sell Products';
    const adFormats = payload.ad_formats || '';
    const basePartnerData = {
      partner_id: payload.partner_id || `RQ-BRD-${Date.now()}`,
      brand_name: payload.brand_name || payload.shop_name || payload.name || '',
      contact_name: payload.name || '',
      designation: payload.designation || '',
      phone: payload.phone || '',
      whatsapp_number: payload.whatsapp_number || payload.phone || '',
      email: payload.email,
      city: payload.city || '',
      website_url: payload.website_url || '',
      categories: payload.categories || '',
      target_stations: payload.target_stations || '',
      pack_formats: payload.pack_formats || '',
      monthly_capacity: payload.monthly_capacity || '',
      gstin: payload.gstin || '',
      notes: payload.inquiry || payload.reason || '',
      source: payload.source || 'partner_with_railquick',
      status: 'pending',
    };

    const brandPartnerData = {
      ...basePartnerData,
      partnership_type: partnershipType,
      ad_formats: adFormats,
    };

    const results = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/brand_partners`, p1.key, brandPartnerData),
      supabasePostRequest(`${p2.url}/rest/v1/brand_partners`, p2.key, brandPartnerData),
    ]);

    results.forEach((res, idx) => {
      if (res.status === 'rejected') {
        console.warn(`[Supabase brand_partners P${idx + 1} notice]:`, res.reason?.message || res.reason);
      }
    });

    if (results.some((r) => r.status === 'fulfilled')) {
      return { success: true };
    }

    // Compatibility retry if brand_partners table exists from the initial migration without partnership_type/ad_formats
    const hasMissingColumnError = results.some((r) => {
      if (r.status !== 'rejected') return false;
      const msg = String(r.reason?.message || r.reason || '');
      return /PGRST204|42703|Could not find the|column/i.test(msg);
    });

    if (hasMissingColumnError) {
      const prefixParts = [
        `[Partnership Type: ${partnershipType}]`,
        adFormats ? `[Ad Placements: ${adFormats}]` : '',
      ].filter(Boolean);
      const legacyPartnerData = {
        ...basePartnerData,
        notes: [prefixParts.join(' '), basePartnerData.notes].filter(Boolean).join('\n'),
      };

      const legacyResults = await Promise.allSettled([
        supabasePostRequest(`${p1.url}/rest/v1/brand_partners`, p1.key, legacyPartnerData),
        supabasePostRequest(`${p2.url}/rest/v1/brand_partners`, p2.key, legacyPartnerData),
      ]);

      if (legacyResults.some((r) => r.status === 'fulfilled')) {
        return { success: true, fallback: 'brand_partners_legacy' };
      }
    }

    // Fallback: if brand_partners SQL migration has not been applied yet, store cleanly into contact_messages
    // so zero brand onboarding leads are ever dropped.
    const fallbackMessage = {
      name: `${brandPartnerData.brand_name} (${brandPartnerData.contact_name})`,
      email: brandPartnerData.email,
      message: [
        `[BRAND PARTNER ${brandPartnerData.partner_id}]`,
        `Partnership Type: ${partnershipType}`,
        `Brand: ${brandPartnerData.brand_name}`,
        `Contact: ${brandPartnerData.contact_name}${brandPartnerData.designation ? ` (${brandPartnerData.designation})` : ''}`,
        `Phone: +91${brandPartnerData.phone}`,
        `City: ${brandPartnerData.city}`,
        `Categories: ${brandPartnerData.categories}`,
        brandPartnerData.target_stations ? `Stations: ${brandPartnerData.target_stations}` : null,
        brandPartnerData.pack_formats ? `Pack Formats: ${brandPartnerData.pack_formats}` : null,
        adFormats ? `Ad Placements: ${adFormats}` : null,
        brandPartnerData.monthly_capacity ? `Capacity: ${brandPartnerData.monthly_capacity}` : null,
        brandPartnerData.website_url ? `Website: ${brandPartnerData.website_url}` : null,
        brandPartnerData.gstin ? `GSTIN: ${brandPartnerData.gstin}` : null,
        brandPartnerData.notes ? `Notes: ${brandPartnerData.notes}` : null,
      ]
        .filter(Boolean)
        .join('\n'),
    };

    const fallbackResults = await Promise.allSettled([
      supabasePostRequest(`${p1.url}/rest/v1/contact_messages`, p1.key, fallbackMessage),
      supabasePostRequest(`${p2.url}/rest/v1/contact_messages`, p2.key, fallbackMessage),
    ]);

    if (fallbackResults.some((r) => r.status === 'fulfilled')) {
      return { success: true, fallback: 'contact_messages' };
    }

    const firstErr = results.find((r) => r.status === 'rejected') as PromiseRejectedResult;
    console.error('[Supabase brand_partner insert failure]:', firstErr?.reason, { localSaved });
    throw firstErr?.reason || new Error('Brand partner submission failed');
  } else {
    throw new Error('Invalid form type');
  }
}

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderInput(input: unknown, maxLen = 250): string {
  return String(input ?? '')
    .replace(/[\r\n\0]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function buildRailQuickEmailHtml({
  bodyHtml,
  signoffHtml,
}: {
  bodyHtml: string;
  signoffHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RailQuick</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#18181b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f5;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4e4e7;box-shadow:0 4px 20px rgba(0,0,0,0.05);">
          <!-- Top Brand Accent -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#16a34a 0%,#22c55e 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Logo Header -->
          <tr>
            <td style="padding:26px 28px 10px 28px;">
              <a href="https://railquick.in" target="_blank" style="text-decoration:none;display:inline-block;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td style="vertical-align:middle;padding-right:9px;">
                      <img src="https://railquick.in/icon.png" width="26" height="26" alt="RailQuick" style="display:block;border-radius:7px;border:0;" />
                    </td>
                    <td style="vertical-align:middle;">
                      <span style="font-size:20px;font-weight:900;letter-spacing:-0.03em;color:#09090b;line-height:1;">Rail<span style="color:#16a34a;">Quick</span></span>
                    </td>
                  </tr>
                </table>
              </a>
            </td>
          </tr>
          <!-- Main Email Body -->
          <tr>
            <td style="padding:12px 28px 26px 28px;font-size:15px;line-height:1.68;color:#27272a;">
              ${bodyHtml}
              <div style="margin-top:22px;padding-top:16px;border-top:1px solid #f4f4f5;font-size:14.5px;line-height:1.65;color:#27272a;">
                ${signoffHtml}
              </div>
            </td>
          </tr>
          <!-- Dark Branded Footer -->
          <tr>
            <td style="background-color:#09090b;padding:28px 28px 22px 28px;color:#ffffff;">
              <div style="font-size:20px;font-weight:800;line-height:1.3;letter-spacing:-0.02em;color:#ffffff;margin-bottom:18px;">
                Making train journeys more convenient.
              </div>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:12px;">
                <tr>
                  <td style="padding:0 22px 10px 0;vertical-align:middle;">
                    <a href="https://railquick.in" target="_blank" style="color:#f4f4f5;text-decoration:none;font-size:14px;font-weight:500;">
                      <img src="https://railquick.in/icon.png" width="16" height="16" alt="" style="vertical-align:middle;border-radius:4px;background:#ffffff;margin-right:7px;border:0;display:inline-block;" />
                      <span style="border-bottom:1px dotted #a1a1aa;padding-bottom:1px;">Website</span>
                      <span style="color:#d4d4d8;font-size:13px;margin-left:3px;">&#8599;</span>
                    </a>
                  </td>
                  <td style="padding:0 0 10px 0;vertical-align:middle;">
                    <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#f4f4f5;text-decoration:none;font-size:14px;font-weight:500;">
                      <span style="display:inline-block;width:16px;height:16px;line-height:16px;text-align:center;border-radius:5px;background-color:#e1306c;background:linear-gradient(135deg,#f58529 0%,#dd2a7b 55%,#8134af 100%);color:#ffffff;font-size:9px;font-weight:800;vertical-align:middle;margin-right:7px;">IG</span>
                      <span style="border-bottom:1px dotted #a1a1aa;padding-bottom:1px;">Instagram</span>
                      <span style="color:#d4d4d8;font-size:13px;margin-left:3px;">&#8599;</span>
                    </a>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding:2px 0 4px 0;vertical-align:middle;">
                    <a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#f4f4f5;text-decoration:none;font-size:14px;font-weight:500;">
                      <span style="display:inline-block;width:16px;height:16px;line-height:16px;text-align:center;border-radius:3px;background-color:#0a66c2;color:#ffffff;font-size:10px;font-weight:800;font-family:Arial,sans-serif;vertical-align:middle;margin-right:7px;">in</span>
                      <span style="border-bottom:1px dotted #a1a1aa;padding-bottom:1px;">Connect with Kartik Guleria</span>
                      <span style="color:#d4d4d8;font-size:13px;margin-left:3px;">&#8599;</span>
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 18px 0;font-size:13px;line-height:1.55;color:#a1a1aa;">
                Have a question, suggestion, or partnership opportunity? Feel free to connect directly with our Founder &amp; CEO.
              </p>
              <div style="border-top:1px solid #27272a;padding-top:16px;text-align:center;font-size:12px;color:#a1a1aa;">
                &copy; 2027 RailQuick Private Limited. All rights reserved.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

interface EmailOptions {
  to: string;
  subject: string;
  body: string;
  html?: string;
  replyTo?: string;
}

const RESEND_QUOTA_COOLDOWN_MS = 10 * 60 * 1000;
const resendQuotaCooldownUntil = new Map<string, number>();

async function postResendEmail(
  apiKey: string,
  payload: { from: string; to: string[]; subject: string; text: string; html?: string; reply_to?: string }
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const resBody = await res.text();
    if (res.ok) {
      let id: string | undefined;
      try {
        id = JSON.parse(resBody)?.id;
      } catch {}
      return { ok: true, status: res.status, body: resBody, id };
    }
    const lowerBody = resBody.toLowerCase();
    const quotaExceeded = res.status === 429 || lowerBody.includes('quota_exceeded');
    const domainUnverified =
      res.status === 403 &&
      (lowerBody.includes('not verified') || lowerBody.includes('verify a domain'));
    console.error(`[Resend] status=${res.status} from=${payload.from} to=${payload.to.join(',')} body=${resBody}`);
    return { ok: false, status: res.status, body: resBody, quotaExceeded, domainUnverified };
  } catch (err: any) {
    const msg = err?.name === 'AbortError' ? 'Resend timeout' : 'Resend network error';
    console.error(`[Resend] ${msg} to=${payload.to.join(',')}`);
    return { ok: false, status: 0, error: msg, quotaExceeded: false, domainUnverified: false };
  } finally {
    clearTimeout(timer);
  }
}

const UNVERIFIED_SENDER_COOLDOWN_MS = 60 * 1000;
const resendUnverifiedUntil = new Map<string, number>();

export async function sendEmail({ to, subject, body, html, replyTo }: EmailOptions): Promise<any> {
  const primaryKey = getResendApiKey();
  const secondaryKey = getRuntimeEnv('SECONDARY_RESEND_API_KEY');
  const uniqueKeys = Array.from(new Set([primaryKey, secondaryKey].filter(Boolean)));
  if (uniqueKeys.length === 0) {
    console.warn('[Resend] No RESEND_API_KEY configured');
    return { ok: false, error: 'Resend key not configured' };
  }

  const now = Date.now();
  const healthyKeys = uniqueKeys.filter((k) => (resendQuotaCooldownUntil.get(k) || 0) <= now);
  const orderedKeys = healthyKeys.length > 0 ? [...healthyKeys, ...uniqueKeys.filter((k) => !healthyKeys.includes(k))] : uniqueKeys;

  const cleanTo = sanitizeHeaderInput(to, 254);
  const cleanSubject = sanitizeHeaderInput(subject, 200);
  const cleanReplyTo = replyTo ? sanitizeHeaderInput(replyTo, 254) : undefined;
  const primaryFrom = getRuntimeEnv('RESEND_FROM', 'RailQuick <noreply@railquick.in>');
  const secondarySenders = Array.from(
    new Set(
      [
        getRuntimeEnv('SECONDARY_RESEND_FROM'),
        primaryFrom,
        'RailQuick <noreply@mail.railquick.in>',
      ].filter(Boolean)
    )
  );
  const ownerFallback = getRuntimeEnv('SECONDARY_RESEND_OWNER_EMAIL', 'kartikgularia1@gmail.com');

  let lastResult: any = { ok: false, error: 'Email delivery failed' };

  for (const apiKey of orderedKeys) {
    const isSecondary = Boolean(secondaryKey && apiKey === secondaryKey && apiKey !== primaryKey);
    const senderList = isSecondary ? secondarySenders : [primaryFrom];
    let hitQuota = false;
    let sawDomainUnverified = false;

    for (const fromAddr of senderList) {
      const cacheKey = `${apiKey.slice(-6)}:${fromAddr}`;
      if ((resendUnverifiedUntil.get(cacheKey) || 0) > now) {
        sawDomainUnverified = true;
        continue;
      }

      const result = await postResendEmail(apiKey, {
        from: fromAddr,
        to: [cleanTo],
        subject: cleanSubject,
        text: body,
        ...(html ? { html } : {}),
        ...(cleanReplyTo ? { reply_to: cleanReplyTo } : {}),
      });
      if (result.ok) {
        const via = isSecondary ? 'secondary' : 'primary';
        console.log(`[Resend] sent via=${via} from=${fromAddr} to=${cleanTo} id=${result.id || 'ok'}`);
        return { ...result, via, from: fromAddr, to: cleanTo };
      }
      lastResult = result;
      if (result.quotaExceeded) {
        resendQuotaCooldownUntil.set(apiKey, Date.now() + RESEND_QUOTA_COOLDOWN_MS);
        hitQuota = true;
        break;
      }
      if (result.domainUnverified) {
        resendUnverifiedUntil.set(cacheKey, Date.now() + UNVERIFIED_SENDER_COOLDOWN_MS);
        sawDomainUnverified = true;
        continue;
      }
      break;
    }

    // If backup key lacks verified domain yet and this is an internal/owner inbox email,
    // route safely through Resend's onboarding sender to the verified owner inbox so leads aren't lost.
    if (
      !hitQuota &&
      sawDomainUnverified &&
      isSecondary &&
      ownerFallback &&
      (cleanTo.toLowerCase() === 'contact@railquick.in' ||
        cleanTo.toLowerCase() === ownerFallback.toLowerCase())
    ) {
      const ownerResult = await postResendEmail(apiKey, {
        from: 'RailQuick <onboarding@resend.dev>',
        to: [ownerFallback],
        subject: cleanSubject,
        text: body,
        ...(html ? { html } : {}),
        ...(cleanReplyTo ? { reply_to: cleanReplyTo } : {}),
      });
      if (ownerResult.ok) {
        console.log(`[Resend] sent via=secondary_owner_fallback to=${ownerFallback} id=${ownerResult.id || 'ok'}`);
        return { ...ownerResult, via: 'secondary_owner_fallback', from: 'onboarding@resend.dev', to: ownerFallback };
      }
      lastResult = ownerResult;
    }
  }

  return lastResult;
}

export function getSafeDbErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error || '');
  if (raw.includes('not configured') || raw.includes('SUPABASE_SERVICE_ROLE_KEY')) {
    return 'Database service keys (SUPABASE_SERVICE_ROLE_KEY) are not configured on the server yet.';
  }
  if (raw.includes('timeout')) {
    return 'Database request timed out. Please try again in a moment.';
  }
  return 'An unexpected error occurred. Please try again.';
}
