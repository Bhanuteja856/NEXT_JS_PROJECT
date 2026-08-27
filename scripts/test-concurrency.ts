import { supabaseAdmin } from '../lib/supabase/server';

/**
 * Concurrency & Integrity Test Script
 * Simulates 10 parallel registrations invoking our database RPC transaction function
 * to verify that coupon number allocations remain strictly unique under parallel serverless loads.
 */
async function runConcurrencyTest() {
  console.log('=== Starting Concurrency Allocation Test ===');
  console.log('Goal: Dispatch 10 parallel ticket creations to verify transaction lock serializability.');

  // Check if credentials are present
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey || serviceKey.startsWith('PASTE_YOUR_')) {
    console.error('❌ ABORTED: Supabase credentials are missing or unconfigured in .env.local.');
    return;
  }

  const numRequests = 10;
  const batchId = `load_${Date.now().toString().slice(-4)}`;

  // Generate 10 parallel database inserts invoking create_coupon_record RPC
  const promises = Array.from({ length: numRequests }).map((_, index) => {
    const code = `CON26-TEST-${batchId}-${index}`;
    const paymentId = `pay_loadtest_${batchId}_${index}`;

    return supabaseAdmin.rpc('create_coupon_record', {
      p_coupon_code: code,
      p_customer_name: `Load Test Attendee ${index}`,
      p_mobile: '9999999999',
      p_email: `load_${index}@test.com`,
      p_payment_id: paymentId,
      p_payment_amount: 100,
      p_payment_status: 'PAID',
      p_coupon_status: 'VALID',
      p_qr_url: `https://test.com/verify/${code}`,
      p_coupon_image_url: `https://test.com/pass_${code}.png`
    });
  });

  console.log(`\nDispatched ${numRequests} RPC transactions simultaneously...`);
  const start = Date.now();
  const results = await Promise.allSettled(promises);
  const duration = Date.now() - start;
  console.log(`All concurrent queries finished in ${duration}ms.\n`);

  const successes: any[] = [];
  const failures: any[] = [];

  results.forEach((res, index) => {
    if (res.status === 'fulfilled') {
      const { data, error } = res.value;
      if (error) {
        failures.push({ index, error: error.message });
      } else {
        successes.push({ index, data });
      }
    } else {
      failures.push({ index, error: res.reason?.message || 'Unknown rejection reason' });
    }
  });

  console.log('=== Summary of Results ===');
  console.log(`Total Requests: ${numRequests}`);
  console.log(`Success Count:  ${successes.length}`);
  console.log(`Failure Count:  ${failures.length}`);

  if (failures.length > 0) {
    console.log('\nFailures details:');
    failures.forEach((f) => {
      console.log(`- Request #${f.index}: ${f.error}`);
    });
  }

  if (successes.length > 0) {
    console.log('\nAllocations audit details:');
    const numbers = successes.map((s) => s.data.coupon_number);
    const codes = successes.map((s) => s.data.coupon_code);

    successes.forEach((s) => {
      console.log(
        `- Index #${s.index} -> Coupon Number: #${String(s.data.coupon_number).padStart(4, '0')}, Code: ${s.data.coupon_code}`
      );
    });

    // Check uniqueness of numbers
    const uniqueNumbers = new Set(numbers);
    const hasDuplicateNumbers = uniqueNumbers.size !== numbers.length;

    // Check uniqueness of codes
    const uniqueCodes = new Set(codes);
    const hasDuplicateCodes = uniqueCodes.size !== codes.length;

    console.log('\n=== Integrity Validation ===');
    if (hasDuplicateNumbers) {
      console.error('❌ INTEGRITY CHECK FAILED: Duplicate coupon numbers detected!');
    } else {
      console.log('✅ INTEGRITY CHECK PASSED: All assigned coupon numbers are strictly unique.');
    }

    if (hasDuplicateCodes) {
      console.error('❌ INTEGRITY CHECK FAILED: Duplicate coupon codes detected!');
    } else {
      console.log('✅ INTEGRITY CHECK PASSED: All assigned coupon codes are strictly unique.');
    }
  }
}

runConcurrencyTest();
