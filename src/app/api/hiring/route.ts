import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, escapeHtml, getSafeDbErrorMessage, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';
import { guardApiRequest } from '@/lib/apiSecurity';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'hiring', limitPerMinute: 20, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const { name, email, phone, role, reason, linkedin, journey } = body;

    // Validation
    if (!name || !email) {
      return NextResponse.json(
        { success: false, message: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    // 1. Insert into Supabase
    try {
      await insertSubmission({
        form_type: 'hiring',
        name: sanitizeHeaderInput(name, 120),
        email: sanitizeHeaderInput(email, 254),
        phone: sanitizeHeaderInput(phone, 30),
        linkedin: sanitizeHeaderInput(linkedin, 300),
        reason: String(reason || '').trim().slice(0, 4000),
        journey: sanitizeHeaderInput(journey, 500),
        inquiry: sanitizeHeaderInput(role, 200),
      });
    } catch (dbError: any) {
      if (dbError.message?.includes('23505') || dbError.message?.includes('duplicate key')) {
        return NextResponse.json(
          { success: true, message: 'Application submitted successfully!' }
        );
      }
      throw dbError;
    }

    // 2. Send rich confirmation summary email directly to applicant (persisted in Supabase; no admin alert)
    try {
      const safeName = sanitizeHeaderInput(name, 120);
      const safeEmail = sanitizeHeaderInput(email, 254);
      const safePhone = sanitizeHeaderInput(phone, 30);
      const safeRole = sanitizeHeaderInput(role, 200);
      const safeReasonText = String(reason || '').trim();
      const safeJourneyText = String(journey || '').trim();
      const safeReasonHtml = safeReasonText ? escapeHtml(safeReasonText).replace(/\n/g, '<br/>') : '';
      const safeJourneyHtml = safeJourneyText ? escapeHtml(safeJourneyText).replace(/\n/g, '<br/>') : '';
      const safeLinkedin = sanitizeHeaderInput(linkedin || '', 300);
      const safeLinkedinHref = /^https?:\/\//i.test(safeLinkedin) ? safeLinkedin : safeLinkedin ? `https://${safeLinkedin}` : '';

      const emailBody = `Hi ${safeName},

Thank you for applying to join RailQuick! We have received your application for:

Applicant: ${safeName}
Role Applied For: ${safeRole || 'General Role'}
Email: ${safeEmail}
${safePhone ? `Phone: ${safePhone}\n` : ''}${safeLinkedin ? `LinkedIn: ${safeLinkedin}\n` : ''}${safeReasonText ? `\nWhy RailQuick:\n${safeReasonText}\n` : ''}${safeJourneyText ? `\nBackground & Journey:\n${safeJourneyText}\n` : ''}
Our team will review your profile and reach out if shortlisted.

Stay connected:
- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/
- Founder LinkedIn: https://www.linkedin.com/in/kartikguleria1/

Regards,
RailQuick Careers Team
RailQuick Private Limited
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            Application Received &middot; ${escapeHtml(safeRole || 'General Role')}
          </div>
          <p style="margin:0 0 12px 0;">Hi <strong style="color:#09090b;">${escapeHtml(safeName)}</strong>,</p>
          <p style="margin:0 0 14px 0;">Thank you for applying to build with <strong style="color:#09090b;">RailQuick</strong>! Below is a summary of your submitted application:</p>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 14px 0;font-size:14px;line-height:1.7;">
            <div><strong style="color:#09090b;">Applicant:</strong> ${escapeHtml(safeName)}</div>
            <div><strong style="color:#09090b;">Role Applied For:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(safeRole || 'General Role')}</span></div>
            <div><strong style="color:#09090b;">Email:</strong> <span style="color:#15803d;font-weight:600;">${escapeHtml(safeEmail)}</span></div>
            ${safePhone ? `<div><strong style="color:#09090b;">Phone:</strong> ${escapeHtml(safePhone)}</div>` : ''}
            ${safeLinkedinHref ? `<div><strong style="color:#09090b;">LinkedIn:</strong> <a href="${escapeHtml(safeLinkedinHref)}" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">View Submitted Profile &#8599;</a></div>` : ''}
          </div>
          ${
            safeReasonHtml
              ? `<div style="margin:0 0 12px 0;">
                  <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#52525b;margin-bottom:5px;">Why RailQuick</div>
                  <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:11px 14px;font-size:13.5px;color:#0f172a;line-height:1.6;">${safeReasonHtml}</div>
                </div>`
              : ''
          }
          ${
            safeJourneyHtml
              ? `<div style="margin:0 0 16px 0;">
                  <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#52525b;margin-bottom:5px;">Your Background</div>
                  <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:11px 14px;font-size:13.5px;color:#0f172a;line-height:1.6;">${safeJourneyHtml}</div>
                </div>`
              : ''
          }
          <p style="margin:0;">Our hiring team reviews every submission personally and will connect with you on the next step.</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Regards,</div>
          <div style="font-weight:800;color:#09090b;">RailQuick Careers Team</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited &middot; <a href="https://railquick.in/hiring" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/hiring</a></div>
        `,
      });

      await sendEmail({
        to: safeEmail,
        subject: `Application Received — ${safeRole || 'RailQuick Team'} | RailQuick`,
        body: emailBody,
        html: htmlBody,
        replyTo: 'contact@railquick.in',
      });
    } catch (emailError) {
      console.error('Failed to send hiring email via Resend:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully!',
    });

  } catch (error) {
    console.error('Hiring API error:', error);
    return NextResponse.json(
      { success: false, message: getSafeDbErrorMessage(error) },
      { status: 500 }
    );
  }
}
