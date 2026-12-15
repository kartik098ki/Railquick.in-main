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

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'contact', limitPerMinute: 25, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const { name, email, inquiry } = body;

    // Validation
    if (!name || !email || !inquiry) {
      return NextResponse.json(
        { success: false, message: 'Name, contact detail, and message are required' },
        { status: 400 }
      );
    }

    const parsedContact = parseEmailOrIndianPhone(email);
    if (!parsedContact.isValid) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address or 10-digit Indian mobile number' },
        { status: 400 }
      );
    }

    const rawInquiry = String(inquiry).trim();
    const finalInquiry = (
      parsedContact.isPhone && !rawInquiry.includes(parsedContact.tenDigitPhone)
        ? `Phone: ${parsedContact.displayLabel}\n${rawInquiry}`
        : rawInquiry
    ).slice(0, 4000);

    // 1. Insert into Supabase
    try {
      await insertSubmission({
        form_type: 'contact',
        name: sanitizeHeaderInput(name, 120),
        email: sanitizeHeaderInput(parsedContact.emailForStorage, 254),
        inquiry: finalInquiry,
      });
    } catch (dbError: any) {
      if (dbError.message?.includes('23505') || dbError.message?.includes('duplicate key')) {
        return NextResponse.json(
          { success: true, message: 'Message sent successfully!' }
        );
      }
      throw dbError;
    }

    // 2. Notify RailQuick Team Inbox + confirm user if submitted via email
    try {
      const safeName = sanitizeHeaderInput(name, 120);
      const safeContactLabel = parsedContact.displayLabel;
      const safeInquiryEscaped = escapeHtml(finalInquiry).replace(/\n/g, '<br/>');

      const adminEmailBody = `New Contact Form Submission on RailQuick

Name: ${safeName}
Contact: ${safeContactLabel}

Details:
${finalInquiry}

Submitted at: ${new Date().toISOString()}`;

      const contactHref = parsedContact.isPhone
        ? `tel:${escapeHtml(parsedContact.tenDigitPhone)}`
        : `mailto:${escapeHtml(parsedContact.emailForStorage)}`;

      const adminHtmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            Direct Team Inbox
          </div>
          <p style="margin:0 0 6px 0;"><strong>Name:</strong> ${escapeHtml(safeName)}</p>
          <p style="margin:0 0 12px 0;"><strong>Contact:</strong> <a href="${contactHref}" style="color:#15803d;font-weight:600;text-decoration:none;">${escapeHtml(safeContactLabel)}</a></p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;font-size:14px;color:#0f172a;line-height:1.6;">
            ${safeInquiryEscaped}
          </div>
        `,
        signoffHtml: `
          <div style="color:#52525b;font-size:13px;">Automated Alert · RailQuick Contact System · <a href="https://railquick.in/contact" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/contact</a></div>
        `,
      });

      const emailTasks: Promise<any>[] = [
        sendEmail({
          to: 'contact@railquick.in',
          subject: `[RailQuick Contact] ${safeName} (${safeContactLabel})`,
          body: adminEmailBody,
          html: adminHtmlBody,
          replyTo: !parsedContact.isPhone ? parsedContact.emailForStorage : undefined,
        }),
      ];

      if (!parsedContact.isPhone) {
        const emailBody = `Hi,

Thank you for reaching out to RailQuick!

This is to confirm that we've successfully received your message.

Our team will review your inquiry and get back to you as soon as possible. We appreciate you taking the time to connect with us.

In the meantime, you can explore our website and follow us for the latest updates:

- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/

For any direct communication, you can also connect with our Founder & CEO, Kartik Guleria, on LinkedIn:

https://www.linkedin.com/in/kartikguleria1/

Thank you for your interest in RailQuick.

Regards,
Team RailQuick
RailQuick Private Limited
https://railquick.in`;

        const htmlBody = buildRailQuickEmailHtml({
          bodyHtml: `
            <p style="margin:0 0 14px 0;">Hi,</p>
            <p style="margin:0 0 14px 0;">Thank you for reaching out to <strong style="color:#09090b;">RailQuick!</strong></p>
            <p style="margin:0 0 14px 0;">This is to confirm that we've successfully received your message.</p>
            <p style="margin:0 0 16px 0;">Our team will review your inquiry and get back to you as soon as possible. We appreciate you taking the time to connect with us.</p>
            <p style="margin:0 0 8px 0;">In the meantime, you can explore our website and follow us for the latest updates:</p>
            <ul style="margin:0 0 16px 0;padding-left:20px;color:#27272a;">
              <li style="margin-bottom:6px;">Website: <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://railquick.in</a></li>
              <li>Instagram: <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://www.instagram.com/railquick/</a></li>
            </ul>
            <p style="margin:0 0 6px 0;">For any direct communication, you can also connect with our Founder &amp; CEO, Kartik Guleria, on LinkedIn:</p>
            <p style="margin:0 0 16px 0;"><a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">https://www.linkedin.com/in/kartikguleria1/</a></p>
            <p style="margin:0;">Thank you for your interest in RailQuick.</p>
          `,
          signoffHtml: `
            <div style="margin-bottom:4px;">Regards,</div>
            <div style="font-weight:800;color:#09090b;">Team RailQuick</div>
            <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited</div>
            <div><a href="https://railquick.in" target="_blank" style="color:#15803d;font-size:13px;font-weight:600;text-decoration:none;">https://railquick.in</a></div>
          `,
        });

        emailTasks.push(
          sendEmail({
            to: parsedContact.emailForStorage,
            subject: "We've Received Your Message | RailQuick",
            body: emailBody,
            html: htmlBody,
            replyTo: 'contact@railquick.in',
          })
        );
      }

      await Promise.allSettled(emailTasks);
    } catch (emailError) {
      console.error('Failed to send contact email via Resend:', emailError);
    }

    return NextResponse.json({
      success: true,
      message: 'Message sent successfully!',
    });

  } catch (error) {
    console.error('Contact API error:', error);
    return NextResponse.json(
      { success: false, message: getSafeDbErrorMessage(error) },
      { status: 500 }
    );
  }
}
