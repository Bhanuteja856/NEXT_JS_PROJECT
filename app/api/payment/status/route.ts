import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const paymentId = searchParams.get('payment_id');

    if (!paymentId) {
      return NextResponse.json(
        { success: false, error: 'Missing payment_id search parameter.' },
        { status: 400 }
      );
    }

    // Query database using service client to protect private details
    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .select('id, coupon_number, coupon_code, coupon_status, coupon_image_url')
      .eq('payment_id', paymentId)
      .maybeSingle();

    if (error) {
      throw new Error(`Database query failed: ${error.message}`);
    }

    // If payment record hasn't been created by the webhook yet
    if (!coupon) {
      return NextResponse.json({
        success: true,
        pending: true,
        message: 'Processing payment confirmation...',
      });
    }

    // If coupon is created but the image generation/upload is still finishing
    if (!coupon.coupon_image_url) {
      return NextResponse.json({
        success: true,
        pending: true,
        message: 'Generating your official digital pass...',
        couponCode: coupon.coupon_code,
      });
    }

    // Pass is fully generated and ready to display
    return NextResponse.json({
      success: true,
      pending: false,
      coupon: {
        id: coupon.id,
        couponNumber: coupon.coupon_number,
        couponCode: coupon.coupon_code,
        couponStatus: coupon.coupon_status,
        couponImageUrl: coupon.coupon_image_url,
      },
    });
  } catch (error: any) {
    console.error('Error fetching payment status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
