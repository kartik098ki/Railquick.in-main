import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, getSafeDbErrorMessage, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';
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

      await Promise.allSettled([
        sendEmail({
          to: safeEmail,
          subject: 'Application Received | RailQuick',
          body: emailBody,
          html: htmlBody,
        }),
        sendEmail({
          to: 'contact@railquick.in',
          subject: `[RailQuick Hiring] ${safeName} — ${safeRole || 'General Role'}`,
          body: `New Hiring Application on RailQuick\n\nName: ${safeName}\nEmail: ${safeEmail}\nPhone: ${safePhone}\nRole: ${safeRole}\nLinkedIn: ${linkedin || 'N/A'}\n\nWhy RailQuick:\n${reason || 'N/A'}\n\nJourney:\n${journey || 'N/A'}`,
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
