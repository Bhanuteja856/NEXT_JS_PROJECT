import crypto from 'crypto';

/**
 * Generates an unguessable, cryptographically secure random coupon code.
 * Format: [PREFIX]-[XXXX]-[XXXX] (e.g., SKL26-X7P4-92KM)
 * 
 * Uses a subset of uppercase alphanumeric characters (Base32 minus ambiguous chars)
 * to prevent human reading/transcription errors (e.g., 0/O, 1/I).
 */
export function generateSecureCouponCode(prefix = 'SKL26'): string {
  const allowedChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const blockLength = 4;
  
  const generateBlock = (): string => {
    const bytes = crypto.randomBytes(blockLength);
    let block = '';
    for (let i = 0; i < blockLength; i++) {
      // Map each byte to our allowed character set
      block += allowedChars[bytes[i] % allowedChars.length];
    }
    return block;
  };

  const block1 = generateBlock();
  const block2 = generateBlock();

  return `${prefix}-${block1}-${block2}`;
}
