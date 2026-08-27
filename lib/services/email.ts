import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase/server';

const resend = new Resend(process.env.RESEND_API_KEY || '');

interface EmailPayload {
  couponId: string;
  email: string;
  customerName: string;
  couponNumber: number;
  couponCode: string;
  verificationUrl: string;
  couponImageUrl: string;
  passImageBuffer?: Buffer;
}

/**
 * Dispatches a confirmation email to the attendee using Resend.
 * Attaches the generated coupon pass PNG and updates the database delivery status.
 */
export async function sendCouponEmail(payload: EmailPayload) {
  const {
    couponId,
    email,
    customerName,
    couponNumber,
    couponCode,
    verificationUrl,
    couponImageUrl,
  } = payload;
  const formattedNumber = `#${String(couponNumber).padStart(4, '0')}`;

  try {
    // If RESEND_API_KEY is missing, bypass sending to avoid crash but log it
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'your-resend-api-key') {
      throw new Error('Resend API key is not configured in environment variables.');
    }

    const { data, error } = await resend.emails.send({
      from: 'Sakleshpur Fest 2026 <onboarding@resend.dev>', // Resend standard sandbox sender
      to: email,
      subject: `🎟️ Sakleshpur Fest 2026 Ticket Confirmed - ${formattedNumber}`,
      html: `
        <div style="font-family: 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #f7faf8;">
          <div style="text-align: center; margin-bottom: 25px;">
            <h2 style="color: #0b1f13; margin: 0; font-size: 28px;">SAKLESHPUR FEST 2026</h2>
            <p style="color: #d4af37; margin: 5px 0 0 0; font-weight: bold; letter-spacing: 2px; font-size: 14px;">OFFICIAL DIGITAL PASS</p>
          </div>
          
          <p style="font-size: 16px; color: #2d3748; line-height: 1.6;">Hi <strong>${customerName}</strong>,</p>
          <p style="font-size: 16px; color: #2d3748; line-height: 1.6;">Thank you for registering! Your payment has been successfully received, and your digital entry pass is confirmed.</p>
          
          <!-- Ticket Details Box -->
          <div style="background-color: #07170e; color: #ffffff; padding: 20px; border-radius: 12px; margin: 25px 0; border: 2px solid #d4af37;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 5px 0; font-size: 14px; color: #a0aec0;">ATTENDEE</td>
                <td style="padding: 5px 0; font-size: 14px; color: #a0aec0; text-align: right;">PASS NUMBER</td>
              </tr>
              <tr>
                <td style="font-size: 18px; font-weight: bold; color: #ffffff;">${customerName}</td>
                <td style="font-size: 18px; font-weight: bold; color: #ffd700; text-align: right;">${formattedNumber}</td>
              </tr>
              <tr>
                <td colspan="2" style="padding-top: 15px; border-bottom: 1px solid #1c3d28;"></td>
              </tr>
              <tr>
                <td style="padding: 15px 0 5px 0; font-size: 14px; color: #a0aec0;">SECURE CODE</td>
                <td style="padding: 15px 0 5px 0; font-size: 14px; color: #a0aec0; text-align: right;">STATUS</td>
              </tr>
              <tr>
                <td style="font-size: 20px; font-family: monospace; font-weight: bold; color: #ffffff;">${couponCode}</td>
                <td style="font-size: 16px; font-weight: bold; color: #10b981; text-align: right;">VALID PASS</td>
              </tr>
            </table>
          </div>

          <p style="font-size: 15px; color: #4a5568; line-height: 1.6;">Your ticket pass has been generated and attached to this email as a PNG. You can also view it online or verify it at the entrance gate by clicking the link below:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background-color: #d4af37; color: #07170e; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              View &amp; Verify Digital Pass
            </a>
          </div>

          <p style="font-size: 12px; color: #718096; line-height: 1.5; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 15px; text-align: center;">
            This is an automated transactional confirmation. Please keep this ticket secure and do not share your secure pass code.
          </p>
        </div>
      `,
      attachments: [
        {
          filename: `SakleshpurFest_Pass_${couponNumber}.png`,
          content: payload.passImageBuffer,
          path: payload.passImageBuffer ? undefined : couponImageUrl, // Fallback to URL if buffer is missing
        },
      ],
    });

    if (error) {
      throw new Error(error.message);
    }

    // Update delivery status in DB as successful
    await supabaseAdmin
      .from('coupons')
      .update({
        delivery_status: {
          email_sent: true,
          email_id: data?.id,
          sent_at: new Date().toISOString(),
        },
      })
      .eq('id', couponId);

    console.log(`Email successfully dispatched to ${email} for coupon ${formattedNumber}`);
    return { success: true, emailId: data?.id };
  } catch (err: any) {
    console.error(`Email dispatch failed for ${email}:`, err.message);

    // Record failure details in DB
    await supabaseAdmin
      .from('coupons')
      .update({
        delivery_status: {
          email_sent: false,
          error: err.message || 'Unknown Resend Error',
          failed_at: new Date().toISOString(),
        },
      })
      .eq('id', couponId);

    return { success: false, error: err.message };
  }
}
