import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * Uploads a generated coupon pass PNG image buffer to the Supabase Storage bucket `coupon-passes`.
 * 
 * @param couponCode The unique coupon code (used as the file name, e.g., SKL26-X7P4-92KM.png).
 * @param imageBuffer The high-resolution PNG image Buffer.
 * @returns Promise resolving to the public URL of the uploaded coupon pass image.
 */
export async function uploadCouponImage(couponCode: string, imageBuffer: Buffer): Promise<string> {
  const fileName = `${couponCode}.png`;

  // Upload buffer directly to Supabase storage
  const { data, error } = await supabaseAdmin.storage
    .from('coupon-passes')
    .upload(fileName, imageBuffer, {
      contentType: 'image/png',
      upsert: true, // Allow overwriting if a pass needs to be re-generated
    });

  if (error) {
    throw new Error(`Failed to upload coupon pass image to Supabase: ${error.message}`);
  }

  // Retrieve the public URL for the uploaded asset
  const { data: urlData } = supabaseAdmin.storage
    .from('coupon-passes')
    .getPublicUrl(fileName);

  if (!urlData || !urlData.publicUrl) {
    throw new Error(`Failed to retrieve public URL for uploaded file: ${fileName}`);
  }

  return urlData.publicUrl;
}
