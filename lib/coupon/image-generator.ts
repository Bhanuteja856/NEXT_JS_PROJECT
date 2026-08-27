import sharp from 'sharp';

interface PassData {
  couponNumber: number;
  couponCode: string;
  customerName: string;
  eventDate: string;
  qrBuffer: Buffer;
}

/**
 * Escapes unsafe XML characters to prevent parsing issues.
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

/**
 * Programmatically generates a 1080x1350px high-resolution PNG festival pass
 * with a dark nature-festive theme and gold/amber accents.
 */
export async function generateCouponPassImage(data: PassData): Promise<Buffer> {
  const formattedNumber = `#${String(data.couponNumber).padStart(4, '0')}`;
  const escapedName = escapeXml(
    data.customerName.length > 22
      ? data.customerName.substring(0, 19) + '...'
      : data.customerName
  );
  const escapedDate = escapeXml(data.eventDate);
  const escapedCode = escapeXml(data.couponCode);
  const qrBase64 = data.qrBuffer.toString('base64');

  // SVG Template (1080x1350px viewport)
  const svgTemplate = `
    <svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <!-- Background Gradient (Deep Forest/Misty Green) -->
        <linearGradient id="bg-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#07170e" />
          <stop offset="50%" stop-color="#030a06" />
          <stop offset="100%" stop-color="#000000" />
        </linearGradient>
        
        <!-- Gold Gradient for Accents & Typography -->
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#BF953F" />
          <stop offset="25%" stop-color="#FCF6BA" />
          <stop offset="50%" stop-color="#B38728" />
          <stop offset="75%" stop-color="#FBF5B7" />
          <stop offset="100%" stop-color="#AA771C" />
        </linearGradient>

        <!-- Amber Accent Gradient -->
        <linearGradient id="amber-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FFD700" />
          <stop offset="100%" stop-color="#FFA500" />
        </linearGradient>
      </defs>

      <style>
        .title-text { font-family: 'Segoe UI', Arial, sans-serif; font-weight: 900; letter-spacing: 2px; }
        .sub-title { font-family: 'Segoe UI', Arial, sans-serif; font-weight: 700; letter-spacing: 12px; }
        .label-text { font-family: 'Segoe UI', Arial, sans-serif; font-weight: 600; letter-spacing: 2px; }
        .value-text { font-family: 'Segoe UI', Arial, sans-serif; font-weight: 700; }
        .code-text { font-family: 'Courier New', Courier, monospace; font-weight: 900; }
      </style>

      <!-- 1. Background -->
      <rect width="1080" height="1350" fill="url(#bg-grad)" />

      <!-- Decorative Nature Background Details (Abstract Coffee Leaves / Organic Shapes) -->
      <path d="M 0,0 C 300,100 200,400 0,600 Z" fill="#0d2115" opacity="0.2" />
      <path d="M 1080,1350 C 780,1250 880,950 1080,750 Z" fill="#0d2115" opacity="0.2" />

      <!-- 2. Borders -->
      <!-- Outer Double Border -->
      <rect x="40" y="40" width="1000" height="1270" fill="none" stroke="url(#gold-grad)" stroke-width="6" rx="24" />
      <rect x="54" y="54" width="972" height="1242" fill="none" stroke="#D4AF37" stroke-width="1.5" stroke-dasharray="12, 8" rx="16" opacity="0.4" />

      <!-- Corner Highlights -->
      <path d="M 30 70 L 70 70 L 70 30" fill="none" stroke="url(#gold-grad)" stroke-width="8" />
      <path d="M 1050 70 L 1010 70 L 1010 30" fill="none" stroke="url(#gold-grad)" stroke-width="8" />
      <path d="M 30 1280 L 70 1280 L 70 1320" fill="none" stroke="url(#gold-grad)" stroke-width="8" />
      <path d="M 1050 1280 L 1010 1280 L 1010 1320" fill="none" stroke="url(#gold-grad)" stroke-width="8" />

      <!-- 3. Header Info -->
      <text x="540" y="165" class="title-text" font-size="60" fill="url(#gold-grad)" text-anchor="middle">SAKLESHPUR FEST 2026</text>
      <text x="540" y="215" class="sub-title" font-size="22" fill="#E5E7EB" text-anchor="middle">OFFICIAL DIGITAL PASS</text>
      <line x1="280" y1="245" x2="800" y2="245" stroke="url(#gold-grad)" stroke-width="2" opacity="0.6" />

      <!-- 4. Coupon Number Badge -->
      <g transform="translate(440, 275)">
        <rect width="200" height="70" rx="16" fill="#11291b" stroke="url(#gold-grad)" stroke-width="3" />
        <text x="100" y="47" class="code-text" font-size="34" fill="url(#amber-grad)" text-anchor="middle">${formattedNumber}</text>
      </g>

      <!-- 5. Attendee Details Grid Card -->
      <g transform="translate(140, 385)">
        <!-- Grid Card Background -->
        <rect width="800" height="280" rx="20" fill="#0d2417" stroke="url(#gold-grad)" stroke-width="2" opacity="0.9" />
        
        <!-- Attendee Column -->
        <text x="50" y="60" class="label-text" font-size="18" fill="#9CA3AF">ATTENDEE NAME</text>
        <text x="50" y="115" class="value-text" font-size="38" fill="#FFFFFF">${escapedName}</text>

        <!-- Event Date Column -->
        <text x="50" y="195" class="label-text" font-size="18" fill="#9CA3AF">EVENT DATE</text>
        <text x="50" y="240" class="value-text" font-size="30" fill="url(#gold-grad)">${escapedDate}</text>

        <!-- Vertical Divider -->
        <line x1="480" y1="35" x2="480" y2="245" stroke="#1c3d28" stroke-width="2" />

        <!-- Passcode Column -->
        <text x="530" y="60" class="label-text" font-size="18" fill="#9CA3AF">SECURE CODE</text>
        <rect x="530" y="85" width="220" height="50" rx="10" fill="#06120c" />
        <text x="640" y="120" class="code-text" font-size="24" fill="#FFFFFF" text-anchor="middle">${escapedCode}</text>

        <text x="530" y="195" class="label-text" font-size="18" fill="#9CA3AF">STATUS</text>
        <text x="530" y="240" class="value-text" font-size="28" fill="#10B981">VALID PASS</text>
      </g>

      <!-- 6. QR Code Section -->
      <!-- White card container to hold the QR code securely -->
      <g transform="translate(365, 705)">
        <rect width="350" height="425" rx="24" fill="#FFFFFF" filter="drop-shadow(0 15px 30px rgba(0,0,0,0.6))" />
        <image href="data:image/png;base64,${qrBase64}" x="25" y="25" width="300" height="300" />
        <text x="175" y="375" class="title-text" font-size="22" fill="#0a1a0f" text-anchor="middle" letter-spacing="4">SCAN TO VERIFY</text>
        <line x1="80" y1="395" x2="270" y2="395" stroke="#E5E7EB" stroke-width="2" />
      </g>

      <!-- 7. Footer -->
      <text x="540" y="1195" class="label-text" font-size="18" fill="#9CA3AF" text-anchor="middle" font-style="italic">
        SECURE DIGITAL COUPON • DO NOT SHARE THIS TICKET
      </text>
      <text x="540" y="1240" class="title-text" font-size="24" fill="#4B5563" text-anchor="middle" letter-spacing="1">
        SAKLESHPUR COFFEE &amp; CULTURAL FESTIVAL
      </text>
    </svg>
  `;

  // Render SVG to PNG using sharp (using adaptive filtering and speed-optimized compression)
  return await sharp(Buffer.from(svgTemplate))
    .png({
      compressionLevel: 6,
      adaptiveFiltering: true,
      force: true
    })
    .toBuffer();
}
