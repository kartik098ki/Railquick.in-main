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

    // 2. Send confirmation email to applicant + admin alert to contact@railquick.in
    try {
      const safeName = sanitizeHeaderInput(name, 120);
      const safeEmail = sanitizeHeaderInput(email, 254);
      const safePhone = sanitizeHeaderInput(phone, 30);
      const safeRole = sanitizeHeaderInput(role, 200);

      const emailBody = `Hi,

Thank you for your interest in RailQuick!

We're pleased to confirm that your application has been successfully received and recorded.

Our team will review your application. If your profile is shortlisted for the next stage or any additional information is required, we'll get in touch with you using the contact details provided.

No further action is required from your side at this moment.

Stay connected with RailQuick for updates and announcements:

- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/

For any questions regarding your application, you can also connect directly with our Founder & CEO, Kartik Guleria:

LinkedIn: https://www.linkedin.com/in/kartikguleria1/

Thank you for considering RailQuick. We appreciate your interest and look forward to staying connected.

Regards,
RailQuick Team
RailQuick Private Limited
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <p style="margin:0 0 14px 0;">Hi,</p>
          <p style="margin:0 0 14px 0;">Thank you for your interest in <strong style="color:#09090b;">RailQuick!</strong></p>
          <p style="margin:0 0 14px 0;">We're pleased to confirm that your application has been successfully received and recorded.</p>
          <p style="margin:0 0 14px 0;">Our team will review your application. If your profile is shortlisted for the next stage or any additional information is required, we'll get in touch with you using the contact details provided.</p>
          <p style="margin:0 0 16px 0;">No further action is required from your side at this moment.</p>
          <p style="margin:0 0 8px 0;">Stay connected with RailQuick for updates and announcements:</p>
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#27272a;">
            <li style="margin-bottom:6px;">Website: <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://railquick.in</a></li>
            <li>Instagram: <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://www.instagram.com/railquick/</a></li>
          </ul>
          <p style="margin:0 0 6px 0;">For any questions regarding your application, you can also connect directly with our Founder &amp; CEO, Kartik Guleria:</p>
          <p style="margin:0 0 16px 0;">LinkedIn: <a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">https://www.linkedin.com/in/kartikguleria1/</a></p>
          <p style="margin:0;">Thank you for considering RailQuick. We appreciate your interest and look forward to staying connected.</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Regards,</div>
          <div style="font-weight:800;color:#09090b;">RailQuick Team</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited</div>
          <div><a href="https://railquick.in" target="_blank" style="color:#15803d;font-size:13px;font-weight:600;text-decoration:none;">https://railquick.in</a></div>
        `,
      });

      const safeReason = escapeHtml(String(reason || 'N/A').trim()).replace(/\n/g, '<br/>');
      const safeJourney = escapeHtml(String(journey || 'N/A').trim()).replace(/\n/g, '<br/>');
      const safeLinkedin = sanitizeHeaderInput(linkedin || '', 300);
      const safeLinkedinHref = /^https?:\/\//i.test(safeLinkedin) ? safeLinkedin : safeLinkedin ? `https://${safeLinkedin}` : '';

      const adminHtmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            New Hiring Application
          </div>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;font-size:14px;line-height:1.65;">
            <div style="margin-bottom:6px;"><strong style="color:#09090b;">Applicant:</strong> ${escapeHtml(safeName)}</div>
            <div style="margin-bottom:6px;"><strong style="color:#09090b;">Role:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(safeRole || 'General Role')}</span></div>
            <div style="margin-bottom:6px;"><strong style="color:#09090b;">Email:</strong> <a href="mailto:${escapeHtml(safeEmail)}" style="color:#15803d;font-weight:600;text-decoration:none;">${escapeHtml(safeEmail)}</a></div>
            <div style="margin-bottom:6px;"><strong style="color:#09090b;">Phone:</strong> ${safePhone ? `<a href="tel:${escapeHtml(safePhone)}" style="color:#09090b;font-weight:600;text-decoration:none;">${escapeHtml(safePhone)}</a>` : 'N/A'}</div>
            <div><strong style="color:#09090b;">LinkedIn:</strong> ${safeLinkedinHref ? `<a href="${escapeHtml(safeLinkedinHref)}" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">View Profile &#8599;</a>` : 'N/A'}</div>
          </div>
          <div style="margin:0 0 12px 0;">
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#52525b;margin-bottom:6px;">Why RailQuick</div>
            <div style="background:#ffffff;border:1px solid #e4e4e7;border-radius:10px;padding:12px 14px;font-size:14px;color:#18181b;line-height:1.6;">${safeReason}</div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#52525b;margin-bottom:6px;">Background &amp; Journey</div>
            <div style="background:#ffffff;border:1px solid #e4e4e7;border-radius:10px;padding:12px 14px;font-size:14px;color:#18181b;line-height:1.6;">${safeJourney}</div>
          </div>
        `,
        signoffHtml: `
          <div style="color:#52525b;font-size:13px;">Automated Alert · RailQuick Hiring Portal · <a href="https://railquick.in/hiring" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/hiring</a></div>
        `,
      });

      await Promise.allSettled([
        sendEmail({
          to: safeEmail,
          subject: 'Application Received | RailQuick',
          body: emailBody,
          html: htmlBody,
          replyTo: 'contact@railquick.in',
        }),
        sendEmail({
          to: 'contact@railquick.in',
          subject: `[RailQuick Hiring] ${safeName} — ${safeRole || 'General Role'}`,
          body: `New Hiring Application on RailQuick\n\nName: ${safeName}\nEmail: ${safeEmail}\nPhone: ${safePhone}\nRole: ${safeRole}\nLinkedIn: ${linkedin || 'N/A'}\n\nWhy RailQuick:\n${reason || 'N/A'}\n\nJourney:\n${journey || 'N/A'}`,
          html: adminHtmlBody,
          replyTo: safeEmail,
        }),
      ]);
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
