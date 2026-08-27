import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, adminSecret } = body;

    if (!code) {
      return NextResponse.json(
        { success: false, error: 'Missing coupon code.' },
        { status: 400 }
      );
    }

    // Authenticate the volunteer using ADMIN_SECRET_KEY
    const serverSecret = process.env.ADMIN_SECRET_KEY;
    if (!serverSecret || adminSecret !== serverSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Secret Key.' },
        { status: 401 }
      );
    }

    // Fetch the coupon details to verify current status
    const { data: coupon, error: fetchError } = await supabaseAdmin
      .from('coupons')
      .select('id, coupon_status')
      .eq('coupon_code', code)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Failed to fetch coupon status: ${fetchError.message}`);
    }

    if (!coupon) {
      return NextResponse.json(
        { success: false, error: 'Coupon does not exist.' },
        { status: 404 }
      );
    }

    if (coupon.coupon_status === 'REDEEMED') {
      return NextResponse.json(
        { success: false, error: 'Coupon has already been redeemed/used.' },
        { status: 400 }
      );
    }

    if (coupon.coupon_status !== 'VALID') {
      return NextResponse.json(
        { success: false, error: `Cannot redeem: Coupon is currently ${coupon.coupon_status}.` },
        { status: 400 }
      );
    }

    // Atomic update of status to REDEEMED
    const { error: updateError } = await supabaseAdmin
      .from('coupons')
      .update({ coupon_status: 'REDEEMED' })
      .eq('id', coupon.id);

    if (updateError) {
      throw new Error(`Failed to redeem coupon: ${updateError.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Check-in validated successfully. Pass marked as REDEEMED.',
    });
  } catch (error: any) {
    console.error('Error redeeming coupon:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
