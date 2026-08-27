import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';
import Razorpay from 'razorpay';
import { z } from 'zod';

import { executeWithRetry } from '@/lib/supabase/retry';

// Input Validation Schema using Zod
const CreateOrderSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  mobile: z.string().regex(/^\d{10}$/, { message: 'Mobile must be a valid 10-digit number.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Validate Input Params
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, mobile, email } = parsed.data;

    // 2. Perform a soft check against the sold coupon limit using executeWithRetry
    const count = await executeWithRetry(async () => {
      const { count, error } = await supabaseAdmin
        .from('coupons')
        .select('*', { count: 'exact', head: true })
        .eq('payment_status', 'PAID');

      if (error) {
        throw new Error(error.message);
      }
      return count;
    });

    if (count !== null && count >= 1000) {
      return NextResponse.json(
        { success: false, error: 'Sold out: Registration is full!' },
        { status: 403 }
      );
    }

    // 3. Initialize Razorpay Client
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret || keyId === 'your-razorpay-key-id' || keySecret === 'your-razorpay-key-secret') {
      throw new Error('Razorpay credentials are not configured in environment variables.');
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // 4. Construct Razorpay Order (₹100 = 10000 Paise)
    const order = await razorpay.orders.create({
      amount: 10000,
      currency: 'INR',
      receipt: `rec_${Date.now()}`,
      notes: {
        name,
        mobile,
        email,
      },
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: keyId,
    });
  } catch (error: any) {
    console.error('Error creating payment order:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
