import { supabaseAdmin } from '../lib/supabase/server';

async function testDb() {
  try {
    console.log('Testing Supabase Connection...');
    console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    console.log('Key prefix:', process.env.SUPABASE_SERVICE_ROLE_KEY?.substring(0, 15));
    
    const { data: buckets, error: storageError } = await supabaseAdmin.storage.listBuckets();
    if (storageError) {
      console.error('❌ Storage buckets list failed:', storageError);
    } else {
      console.log('✅ Storage buckets found:', buckets);
    }

    const { count, error } = await supabaseAdmin
      .from('coupons')
      .select('*', { count: 'exact', head: true })
      .eq('payment_status', 'PAID');

    if (error) {
      console.error('❌ Count select failed:', error);
    } else {
      console.log('✅ Count select succeeded! Count:', count);
    }
  } catch (err) {
    console.error('❌ Diagnostic error:', err);
  }
}

testDb();
