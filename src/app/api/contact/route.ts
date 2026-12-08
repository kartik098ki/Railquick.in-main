import { NextRequest, NextResponse } from 'next/server';
import { buildRailQuickEmailHtml, insertSubmission, sanitizeHeaderInput, sendEmail } from '@/lib/services';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, inquiry } = body;

    // Validation
    if (!name || !email || !inquiry) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and message are required' },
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
        form_type: 'contact',
        name: sanitizeHeaderInput(name, 120),
        email: sanitizeHeaderInput(email, 254),
        inquiry: String(inquiry).trim().slice(0, 4000),
      });
    } catch (dbError: any) {
      if (dbError.message?.includes('23505') || dbError.message?.includes('duplicate key')) {
        return NextResponse.json(
          { success: true, message: 'Message sent successfully!' }
        );
      }
      throw dbError;
    }

    // 2. Send automatic email via Resend (failsafe)
    try {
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

      await sendEmail({
        to: email,
        subject: "We've Received Your Message | RailQuick",
        body: emailBody,
        html: htmlBody,
      });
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
      { success: false, message: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
