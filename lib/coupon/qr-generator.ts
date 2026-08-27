import QRCode from 'qrcode';

/**
 * Generates a high-quality QR code image buffer.
 * 
 * @param verificationUrl The URL that the QR code will scan to (for coupon verification).
 * @returns Promise resolving to a PNG image Buffer.
 */
export async function generateCouponQR(verificationUrl: string): Promise<Buffer> {
  return await QRCode.toBuffer(verificationUrl, {
    type: 'png',
    width: 400, // 400x400px high resolution
    margin: 2,  // Minimal white padding around the matrix
    color: {
      dark: '#000000',  // Black QR blocks
      light: '#FFFFFF', // White background (required for easy scanner detection)
    },
    errorCorrectionLevel: 'Q', // High error correction level
  });
}
