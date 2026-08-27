import { NextResponse, after } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { supabaseAdmin } from '@/lib/supabase/server';
import { generateSecureCouponCode } from '@/lib/coupon/code-generator';
import { generateCouponQR } from '@/lib/coupon/qr-generator';
import { generateCouponPassImage } from '@/lib/coupon/image-generator';
import { uploadCouponImage } from '@/lib/services/storage';
import { sendCouponEmail } from '@/lib/services/email';
import { executeWithRetry } from '@/lib/supabase/retry';

export async function POST(request: Request) {
  try {
    const signature = request.headers.get('x-razorpay-signature') || '';
    const rawBody = await request.text();
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

    // 1. Verify signature to ensure the request is authentically from Razorpay
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (expectedSignature !== signature) {
      console.warn('Razorpay webhook signature verification failed.');
      return NextResponse.json({ success: false, error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    let paymentId = '';
    let orderId = '';
    let amountPaise = 10000;
    let name = '';
    let mobile = '';
    let email = '';

    // 2. Extract payment details based on the event type
    if (event === 'payment.captured') {
      const payment = payload.payload.payment.entity;
      paymentId = payment.id;
      orderId = payment.order_id;
      amountPaise = payment.amount;
      name = payment.notes?.name;
      mobile = payment.notes?.mobile;
      email = payment.notes?.email;
    } else if (event === 'order.paid') {
      const order = payload.payload.order.entity;
      orderId = order.id;
      amountPaise = order.amount;
      name = order.notes?.name;
      mobile = order.notes?.mobile;
      email = order.notes?.email;
      paymentId = payload.payload.payment?.entity?.id || `pay_ord_${orderId}`;
    } else {
      // Return 200 OK for other unhandled events so Razorpay doesn't retry
      return NextResponse.json({ success: true, message: `Event ${event} ignored` });
    }

    // 3. Fallback extraction of customer notes from Razorpay Order if missing in Payment
    if ((!name || !mobile || !email) && orderId) {
      try {
        const keyId = process.env.RAZORPAY_KEY_ID;
        const keySecret = process.env.RAZORPAY_KEY_SECRET;
        if (keyId && keySecret) {
          const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
          const order = await razorpay.orders.fetch(orderId);
          if (order && order.notes) {
            name = name || (order.notes.name as string);
            mobile = mobile || (order.notes.mobile as string);
            email = email || (order.notes.email as string);
          }
        }
      } catch (err) {
        console.error('Failed to fetch fallback order details from Razorpay:', err);
      }
    }

    // Apply strict fallback values in case they are completely omitted in payment notes
    name = name || 'Sakleshpur Guest';
    mobile = mobile || '0000000000';
    email = email || 'guest@sakleshpurfest.in';

    // 4. Idempotency Check: Verify if this payment has already been processed using executeWithRetry
    const existingCoupon = await executeWithRetry(async () => {
      const { data, error } = await supabaseAdmin
        .from('coupons')
        .select('id, coupon_number, coupon_code, coupon_image_url')
        .eq('payment_id', paymentId)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }
      return data;
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    if (existingCoupon) {
      console.log(`Payment ID ${paymentId} has already been processed. Returning 200 OK (idempotent).`);
      
      // If payment exists but email failed previously, we can attempt a retry here
      return NextResponse.json({
        success: true,
        message: 'Payment already processed',
        couponCode: existingCoupon.coupon_code,
      });
    }

    // 5. Generate secure code
    const couponCode = generateSecureCouponCode();
    const verificationUrl = `${appUrl}/verify/${couponCode}`;

    // 6. Execute database transaction to reserve the coupon number atomically using executeWithRetry.
    // We pass p_coupon_image_url as null first to resolve the circular dependency.
    let newCoupon;
    try {
      newCoupon = await executeWithRetry(async () => {
        const { data, error } = await supabaseAdmin.rpc('create_coupon_record', {
          p_coupon_code: couponCode,
          p_customer_name: name,
          p_mobile: mobile,
          p_email: email,
          p_payment_id: paymentId,
          p_payment_amount: amountPaise / 100,
          p_payment_status: 'PAID',
          p_coupon_status: 'VALID',
          p_qr_url: verificationUrl,
          p_coupon_image_url: null,
        });

        if (error) {
          throw new Error(error.message);
        }
        return data;
      });
    } catch (insertError: any) {
      // If the limit of 1000 has been reached or other unique constraint fails
      console.error('Atomic registration transaction failed:', insertError.message);
      return NextResponse.json({ success: false, error: insertError.message }, { status: 409 });
    }

    const couponNumber = newCoupon.coupon_number;
    const couponUuid = newCoupon.id;

    // 7. Generate QR and ticket image using the allocated Coupon Number
    console.log(`Allocated Coupon Number: ${couponNumber}. Compiling ticket pass image.`);
    const qrBuffer = await generateCouponQR(verificationUrl);
    const passImageBuffer = await generateCouponPassImage({
      couponNumber,
      couponCode,
      customerName: name,
      eventDate: 'April 24-26, 2026',
      qrBuffer,
    });

    // 8. Upload the pass to Supabase Storage
    const publicImageUrl = await uploadCouponImage(couponCode, passImageBuffer);

    // 9. Update the database record with the uploaded image URL using executeWithRetry
    try {
      await executeWithRetry(async () => {
        const { error } = await supabaseAdmin
          .from('coupons')
          .update({ coupon_image_url: publicImageUrl })
          .eq('id', couponUuid);

        if (error) {
          throw new Error(error.message);
        }
      });
    } catch (updateError: any) {
      console.error(`Failed to update image URL for coupon ID ${couponUuid}:`, updateError.message);
    }

    // 10. Schedule Resend email delivery to run in the background
    // Using after() prevents email sending latency from delaying the webhook response.
    console.log(`Scheduling background email delivery to: ${email}`);
    after(async () => {
      try {
        await sendCouponEmail({
          couponId: couponUuid,
          email,
          customerName: name,
          couponNumber,
          couponCode,
          verificationUrl,
          couponImageUrl: publicImageUrl,
          passImageBuffer, // Pass buffer directly to avoid download delay
        });
      } catch (err: any) {
        console.error(`Background email dispatch failed for ${email}:`, err.message);
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Webhook processed successfully',
      couponCode,
      couponNumber,
    });
  } catch (error: any) {
    console.error('Fatal error inside payment webhook:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
