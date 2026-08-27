import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, couponId, adminSecret } = body;

    // Validate the admin secret
    const serverSecret = process.env.ADMIN_SECRET_KEY;
    if (!serverSecret || adminSecret !== serverSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Secret Key.' },
        { status: 401 }
      );
    }

    if (!couponId || !action) {
      return NextResponse.json(
        { success: false, error: 'Missing parameters: couponId or action.' },
        { status: 400 }
      );
    }

    let status = '';
    if (action === 'check-in') {
      status = 'REDEEMED';
    } else if (action === 'cancel') {
      status = 'CANCELLED';
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action parameter.' },
        { status: 400 }
      );
    }

    // Perform database update
    const { error } = await supabaseAdmin
      .from('coupons')
      .update({ coupon_status: status })
      .eq('id', couponId);

    if (error) {
      throw new Error(`Database transaction failed: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      message: `Coupon status successfully updated to ${status}.`,
    });
  } catch (error: any) {
    console.error('Error executing admin action:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
