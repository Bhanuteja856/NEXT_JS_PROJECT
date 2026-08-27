import { supabaseAdmin } from '@/lib/supabase/server';
import VerifyClient from './VerifyClient';

export const revalidate = 0; // Dynamic on-ground checks, disable static caching

interface PageProps {
  params: Promise<{ code: string }>;
}

export default async function VerifyPage({ params }: PageProps) {
  const { code } = await params;
  let dbError: string | null = null;
  let couponData = null;

  try {
    // Query directly from database securely using service client
    const { data: coupon, error } = await supabaseAdmin
      .from('coupons')
      .select('id, coupon_number, coupon_code, customer_name, coupon_status, created_at')
      .eq('coupon_code', code)
      .maybeSingle();

    if (error) {
      dbError = error.message;
    } else if (coupon) {
      couponData = {
        id: coupon.id,
        coupon_number: coupon.coupon_number,
        coupon_code: coupon.coupon_code,
        customer_name: coupon.customer_name,
        coupon_status: coupon.coupon_status,
        created_at: coupon.created_at,
      };
    }
  } catch (err: any) {
    dbError = err.message || 'Database connection error';
  }

  return (
    <VerifyClient
      code={code}
      initialCoupon={couponData}
      dbError={dbError}
    />
  );
}
