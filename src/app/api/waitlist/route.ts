import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, escapeHtml, getSafeDbErrorMessage, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';
import { guardApiRequest } from '@/lib/apiSecurity';
import { parseEmailOrIndianPhone } from '@/lib/contactInput';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'waitlist', limitPerMinute: 30, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email or mobile number is required' },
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

    const finalEmail = parsedContact.emailForStorage;
    const finalCity = String(body.city || '').trim();

    // 1. Insert into Supabase
    try {
      await insertSubmission({
        form_type: 'waitlist',
        name: sanitizeHeaderInput(name, 120),
        email: finalEmail,
        city: sanitizeHeaderInput(finalCity, 120),
      });
    } catch (dbError: any) {
      if (dbError?.message?.includes('23505') || dbError?.message?.includes('duplicate key')) {
        return NextResponse.json(
          { success: true, message: "You're already on the waitlist! We'll be in touch soon." }
        );
      }
      throw dbError;
    }

    // 2. Send automatic email via Resend (failsafe for valid email addresses)
    if (!parsedContact.isPhone) {
      const cleanName = sanitizeHeaderInput(name, 120);
      const cleanCityDisplay = sanitizeHeaderInput(finalCity, 120);
      const emailBody = `Hi${cleanName ? ` ${cleanName}` : ''},

Thank you for joining the RailQuick Early Access Waitlist!

Registration Details:
Email: ${parsedContact.emailForStorage}${cleanCityDisplay ? `\nPreferred Hub / City: ${cleanCityDisplay}` : ''}

You'll be among the first to hear when RailQuick seat-side essentials launch across your corridor.

Warm Regards,
Team RailQuick
RailQuick Private Limited
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#f0fdf4;border:1px solid #bbf7d0;color:#15803d;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:12px;">
            Early Access Waitlist &middot; Confirmed
          </div>
          <p style="margin:0 0 12px 0;">Hi${cleanName ? ` <strong style="color:#09090b;">${escapeHtml(cleanName)}</strong>` : ''},</p>
          <p style="margin:0 0 14px 0;">Thank you for joining <strong style="color:#09090b;">RailQuick</strong>! Your early-access registration has been confirmed:</p>
          <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px 16px;margin:0 0 16px 0;font-size:14px;line-height:1.7;">
            ${cleanName ? `<div><strong style="color:#09090b;">Name:</strong> ${escapeHtml(cleanName)}</div>` : ''}
            <div><strong style="color:#09090b;">Registered Email:</strong> <span style="color:#15803d;font-weight:600;">${escapeHtml(parsedContact.emailForStorage)}</span></div>
            ${cleanCityDisplay ? `<div><strong style="color:#09090b;">Selected Hub / City:</strong> ${escapeHtml(cleanCityDisplay)}</div>` : ''}
          </div>
          <p style="margin:0 0 12px 0;">You&apos;ll be first in line for launch updates across Indian Railways stations and onboard essential deliveries.</p>
          <p style="margin:0;">We look forward to serving you right at your train seat!</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Warm Regards,</div>
          <div style="font-weight:800;color:#09090b;">Team RailQuick</div>
          <div style="color:#52525b;font-size:13.5px;">RailQuick Private Limited &middot; <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">railquick.in</a></div>
        `,
      });

      try {
        await sendEmail({
          to: parsedContact.emailForStorage,
          subject: "Welcome to RailQuick | Registration Confirmed",
          body: emailBody,
          html: htmlBody,
          replyTo: 'contact@railquick.in',
        });
      } catch (emailError) {
        console.error('Failed to send waitlist email via Resend:', emailError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Welcome to RailQuick.",
    });

  } catch (error) {
    console.error('Waitlist API error:', error);
    return NextResponse.json(
      { success: false, message: getSafeDbErrorMessage(error) },
      { status: 500 }
    );
  }
}
