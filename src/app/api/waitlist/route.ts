import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';
import { guardApiRequest } from '@/lib/apiSecurity';

export async function POST(request: NextRequest) {
  const denied = guardApiRequest(request, { scope: 'waitlist', limitPerMinute: 15, requireJsonPost: true });
  if (denied) return denied;

  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    const trimmedInput = String(email || '').trim();
    const rawDigits = trimmedInput.replace(/\D/g, '');
    const isPhone = /^[0-9+\s-]{10,15}$/.test(trimmedInput) && (rawDigits.length === 10 || (rawDigits.length === 12 && rawDigits.startsWith('91')));
    const tenDigitPhone = isPhone ? rawDigits.slice(-10) : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!isPhone && !emailRegex.test(trimmedInput)) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid email address or 10-digit Indian mobile number' },
        { status: 400 }
      );
    }

    const finalEmail = isPhone
      ? `${tenDigitPhone}@sms.railquick.in`
      : trimmedInput;
    const finalCity = isPhone
      ? `${body.city ? `${String(body.city).trim()} · ` : ''}Phone: +91${tenDigitPhone}`.trim()
      : (body.city || '');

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
    if (!isPhone && emailRegex.test(trimmedInput)) {
      const emailBody = `Hi,

Thank you for registering with RailQuick!

We're glad to have you with us.

RailQuick is building a more convenient way for train passengers to access essential products directly at their seats, making everyday train journeys a little easier.

We've successfully received your registration. We're currently conducting pilot operations and improving the experience as we prepare for our wider launch.

You'll be among the first to hear about our launch, new services, and important updates.

In the meantime, stay connected with us:

- Website: https://railquick.in
- Instagram: https://www.instagram.com/railquick/

Have a question or want to connect directly? Feel free to reach out to me on LinkedIn: https://www.linkedin.com/in/kartikguleria1/

Thank you for being part of our journey. We look forward to serving you soon!

Warm Regards,
Kartik Guleria
Founder & CEO
RailQuick Private Limited
India's Train Delivery App
https://railquick.in`;

      const htmlBody = buildRailQuickEmailHtml({
        bodyHtml: `
          <p style="margin:0 0 14px 0;">Hi,</p>
          <p style="margin:0 0 14px 0;">Thank you for registering with <strong style="color:#09090b;">RailQuick!</strong></p>
          <p style="margin:0 0 14px 0;">We're glad to have you with us.</p>
          <p style="margin:0 0 14px 0;">RailQuick is building a more convenient way for train passengers to access essential products directly at their seats, making everyday train journeys a little easier.</p>
          <p style="margin:0 0 14px 0;">We've successfully received your registration. We're currently conducting pilot operations and improving the experience as we prepare for our wider launch.</p>
          <p style="margin:0 0 16px 0;">You'll be among the first to hear about our launch, new services, and important updates.</p>
          <p style="margin:0 0 8px 0;">In the meantime, stay connected with us:</p>
          <ul style="margin:0 0 16px 0;padding-left:20px;color:#27272a;">
            <li style="margin-bottom:6px;">Website: <a href="https://railquick.in" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://railquick.in</a></li>
            <li>Instagram: <a href="https://www.instagram.com/railquick/" target="_blank" style="color:#15803d;font-weight:600;text-decoration:none;">https://www.instagram.com/railquick/</a></li>
          </ul>
          <p style="margin:0 0 14px 0;">Have a question or want to connect directly? Feel free to reach out to me on LinkedIn: <a href="https://www.linkedin.com/in/kartikguleria1/" target="_blank" style="color:#0a66c2;font-weight:600;text-decoration:none;">https://www.linkedin.com/in/kartikguleria1/</a></p>
          <p style="margin:0;">Thank you for being part of our journey. We look forward to serving you soon!</p>
        `,
        signoffHtml: `
          <div style="margin-bottom:4px;">Warm Regards,</div>
          <div style="font-weight:800;color:#09090b;">Kartik Guleria</div>
          <div style="color:#52525b;font-size:13.5px;">Founder &amp; CEO</div>
          <div style="font-weight:800;color:#09090b;margin-top:2px;">RailQuick Private Limited</div>
          <div style="color:#15803d;font-weight:600;font-size:13.5px;">India's Train Delivery App</div>
          <div><a href="https://railquick.in" target="_blank" style="color:#52525b;font-size:13px;text-decoration:none;">https://railquick.in</a></div>
        `,
      });

      try {
        await sendEmail({
          to: trimmedInput,
          subject: "Welcome to RailQuick | Registration Confirmed",
          body: emailBody,
          html: htmlBody,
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
      { success: false, message: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
