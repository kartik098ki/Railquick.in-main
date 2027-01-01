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

    // 2. Send rich confirmation summary email directly to submitter when email was provided
    // (All leads persist in Supabase; admin alerts are not routed to Kartik's inbox)
    try {
      if (!parsedContact.isPhone) {
        const safeName = sanitizeHeaderInput(name, 120);
        const safeContactLabel = parsedContact.displayLabel;
        const explicitTopic = sanitizeHeaderInput(body.topic, 120);
        const explicitSubReason = sanitizeHeaderInput(body.subReason, 160);
        const explicitOrderRef = sanitizeHeaderInput(body.orderRef, 80);
        const explicitRawMsg = typeof body.rawMessage === 'string' ? body.rawMessage.trim().slice(0, 3500) : '';

        // Also gracefully extract topic/subReason from bracket prefix if caller didn't send separate keys
        let parsedTopic = explicitTopic || 'General Inquiry';
        let parsedSubReason = explicitSubReason;
        let parsedOrderRef = explicitOrderRef;
        let userMessageText = explicitRawMsg;

        if (!explicitRawMsg) {
          const lines = finalInquiry.split('\n');
          const headerMatch = lines[0]?.match(/^\[([^\]]+)\]/);
          if (headerMatch) {
            const parts = headerMatch[1].split('—').map((s) => s.trim());
            if (!explicitTopic && parts[0]) parsedTopic = parts[0];
            if (!explicitSubReason && parts[1]) parsedSubReason = parts[1];
            lines.shift();
          }
          if (lines[0]?.startsWith('Order / PNR:')) {
            if (!explicitOrderRef) parsedOrderRef = lines[0].replace('Order / PNR:', '').trim();
            lines.shift();
          }
          userMessageText = lines.join('\n').trim() || finalInquiry;
        }

        const safeMessageHtml = escapeHtml(userMessageText).replace(/\n/g, '<br/>');
        const badgeLabel = parsedSubReason ? `${parsedTopic} · ${parsedSubReason}` : parsedTopic;

        const emailBody = `Hi ${safeName},

Thank you for contacting RailQuick! We have received your submission and recorded your details below:

Category: ${parsedTopic}
${parsedSubReason ? `Specific Topic: ${parsedSubReason}\n` : ''}${parsedOrderRef ? `Order / PNR Reference: ${parsedOrderRef}\n` : ''}Submitted Contact: ${safeContactLabel}

Your Message:
${userMessageText}

Our support & partnerships team will review your request and reply to you shortly.

Stay connected:
- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/
- Founder LinkedIn: https://www.linkedin.com/in/kartikguleria1/

Regards,
Team RailQuick
RailQuick Private Limited
https://railquick.in`;

        const htmlBody = buildRailQuickEmailHtml({
          bodyHtml: `
            <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
              ${escapeHtml(badgeLabel)}
            </div>
            <p style="margin:0 0 12px 0;">Hi <strong style="color:#09090b;">${escapeHtml(safeName)}</strong>,</p>
            <p style="margin:0 0 14px 0;">Thank you for reaching out to <strong style="color:#09090b;">RailQuick</strong>! We have received your inquiry with the exact details you submitted:</p>
            <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 14px 0;font-size:14px;line-height:1.7;">
              <div><strong style="color:#09090b;">Submitted By:</strong> ${escapeHtml(safeName)}</div>
              <div><strong style="color:#09090b;">Contact:</strong> <span style="color:#15803d;font-weight:600;">${escapeHtml(safeContactLabel)}</span></div>
              <div><strong style="color:#09090b;">Category:</strong> <span style="color:#15803d;font-weight:700;">${escapeHtml(parsedTopic)}</span></div>
              ${parsedSubReason ? `<div><strong style="color:#09090b;">Specific Topic:</strong> ${escapeHtml(parsedSubReason)}</div>` : ''}
              ${parsedOrderRef ? `<div><strong style="color:#09090b;">Order / PNR Reference:</strong> ${escapeHtml(parsedOrderRef)}</div>` : ''}
            </div>
            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;margin:0 0 16px 0;font-size:13.5px;color:#0f172a;line-height:1.6;">
              <strong>Your Submitted Message:</strong><br/>${safeMessageHtml}
            </div>
            <p style="margin:0;">Our team is reviewing your request and will get back to you shortly.</p>
          `,
          signoffHtml: `
            <div style="margin-bottom:4px;">Regards,</div>
            <div style="font-weight:800;color:#09090b;">Team RailQuick</div>
            <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited &middot; <a href="https://railquick.in/contact" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in/contact</a></div>
          `,
        });

        await sendEmail({
          to: parsedContact.emailForStorage,
          subject: `We Received Your ${parsedTopic} | RailQuick`,
          body: emailBody,
          html: htmlBody,
          replyTo: 'contact@railquick.in',
        });
      }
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
