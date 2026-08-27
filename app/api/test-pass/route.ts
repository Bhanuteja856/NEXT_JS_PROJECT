import { NextResponse } from 'next/server';
import { generateSecureCouponCode } from '@/lib/coupon/code-generator';
import { generateCouponQR } from '@/lib/coupon/qr-generator';
import { generateCouponPassImage } from '@/lib/coupon/image-generator';

export async function GET() {
  try {
    // 1. Generate a mock secure code
    const couponCode = generateSecureCouponCode();
    
    // 2. Generate a verification URL pointing to the local app
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const verificationUrl = `${appUrl}/verify/${couponCode}`;
    
    // 3. Generate QR code buffer
    const qrBuffer = await generateCouponQR(verificationUrl);
    
    // 4. Generate the high-resolution ticket pass image buffer
    const passImageBuffer = await generateCouponPassImage({
      couponNumber: 42,
      couponCode,
      customerName: 'Gudi Bhanu Teja',
      eventDate: 'April 24-26, 2026',
      qrBuffer,
    });

    // 5. Stream the PNG image buffer directly to the browser
    return new Response(new Uint8Array(passImageBuffer), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store, must-revalidate',
      },
    });
  } catch (error: any) {
    console.error('Error generating test pass:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
