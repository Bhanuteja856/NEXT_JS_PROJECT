import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import { executeWithRetry } from '@/lib/supabase/retry';

export const revalidate = 0; // Disable cache for live inventory count

/**
 * Public endpoint to fetch remaining ticket count without exposing column metadata.
 */
export async function GET() {
  try {
    const soldCount = await executeWithRetry(async () => {
      const { count, error } = await supabaseAdmin
        .from('coupons')
        .select('*', { count: 'exact', head: true })
        .eq('payment_status', 'PAID');

      if (error) {
        throw new Error(error.message);
      }
      return count || 0;
    });

    const remaining = Math.max(0, 1000 - soldCount);

    return NextResponse.json({
      success: true,
      remaining,
      soldOut: remaining <= 0,
    });
  } catch (error: any) {
    console.error('Error fetching ticket counts:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
