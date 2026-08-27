import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const adminSecret = searchParams.get('adminSecret');

    const serverSecret = process.env.ADMIN_SECRET_KEY;
    if (!serverSecret || adminSecret !== serverSecret) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Invalid Admin Secret Key.' },
        { status: 401 }
      );
    }

    // Retrieve all coupons ordered by creation date
    const { data: coupons, error } = await supabaseAdmin
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to retrieve entries: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      coupons,
    });
  } catch (error: any) {
    console.error('Error fetching admin coupon list:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
