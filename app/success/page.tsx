'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Leaf, ArrowLeft, Loader2, Download, CheckCircle2, Ticket, ExternalLink, Calendar, MapPin } from 'lucide-react';

interface CouponPass {
  id: string;
  couponNumber: number;
  couponCode: string;
  couponStatus: string;
  couponImageUrl: string;
}

// Subcomponent to handle the search parameters and status polling
function SuccessContent() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get('payment_id');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('Verifying your payment...');
  const [coupon, setCoupon] = useState<CouponPass | null>(null);

  useEffect(() => {
    if (!paymentId) {
      setError('No payment identifier detected. Please complete registration first.');
      setLoading(false);
      return;
    }

    let pollInterval: NodeJS.Timeout;
    
    const checkStatus = async () => {
      try {
        const res = await fetch(`/api/payment/status?payment_id=${paymentId}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to fetch status.');
        }

        if (data.pending) {
          // Keep polling, update user message
          setStatusMessage(data.message || 'Processing ticket...');
          return;
        }

        // Processing finished! Clear polling and display coupon
        setCoupon(data.coupon);
        setLoading(false);
        clearInterval(pollInterval);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Error checking payment confirmation.');
        setLoading(false);
        clearInterval(pollInterval);
      }
    };

    // Run immediately and then poll every 1.5 seconds
    checkStatus();
    pollInterval = setInterval(checkStatus, 1500);

    return () => clearInterval(pollInterval);
  }, [paymentId]);

  const handleDownload = async () => {
    if (!coupon?.couponImageUrl) return;
    try {
      const response = await fetch(coupon.couponImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `SakleshpurFest_Pass_${coupon.couponCode}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback in case of CORS block
      window.open(coupon.couponImageUrl, '_blank');
    }
  };

  const getWhatsAppShareUrl = (): string => {
    if (!coupon) return '';
    const formattedNum = `#${String(coupon.couponNumber).padStart(4, '0')}`;
    const text = `Hey! I just booked my entry pass for Sakleshpur Fest 2026! My digital pass number is ${formattedNum}. Book yours at: ${window.location.origin}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };

  // 1. Loading State Screen
  if (loading) {
    return (
      <div className="text-center py-12 space-y-6">
        <Loader2 className="h-12 w-12 animate-spin text-[#d4af37] mx-auto" />
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Hold on tight!</h3>
          <p className="text-sm text-gray-400 max-w-xs mx-auto leading-relaxed">{statusMessage}</p>
        </div>
      </div>
    );
  }

  // 2. Error State Screen
  if (error) {
    return (
      <div className="text-center py-12 space-y-6 bg-red-950/20 border border-red-900/40 rounded-3xl p-8">
        <div className="text-red-500 font-extrabold text-lg">Booking Error</div>
        <p className="text-sm text-gray-400 leading-relaxed max-w-sm mx-auto">{error}</p>
        <Link href="/buy" className="inline-flex bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-extrabold py-3 px-8 rounded-xl transition duration-200">
          Try Again
        </Link>
      </div>
    );
  }

  if (!coupon) return null;

  const formattedNumber = `#${String(coupon.couponNumber).padStart(4, '0')}`;

  // 3. Success State Screen
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Left Column: Details */}
      <div className="lg:col-span-6 space-y-6">
        <div className="flex items-center space-x-3 text-[#10b981] bg-[#0c2415] border border-[#10b981]/30 p-4 rounded-2xl">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <h3 className="font-extrabold text-white text-md">Registration Confirmed</h3>
            <p className="text-xs text-gray-400">A confirmation mail has been sent to your email.</p>
          </div>
        </div>

        <div className="bg-[#081a10] border border-[#1d482c] rounded-2xl p-6 space-y-4">
          <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Ticket Info</h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#05110a] p-4 rounded-xl">
              <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider">Pass Number</span>
              <span className="text-lg font-black text-[#ffd700]">{formattedNumber}</span>
            </div>
            <div className="bg-[#05110a] p-4 rounded-xl">
              <span className="text-[10px] text-gray-500 font-bold block uppercase tracking-wider">Secure Code</span>
              <span className="text-md font-mono font-bold text-white">{coupon.couponCode}</span>
            </div>
          </div>

          <div className="border-t border-[#163d24] pt-4 space-y-3">
            <div className="flex items-center space-x-3 text-xs text-gray-400">
              <Calendar className="h-4 w-4 text-[#d4af37]" />
              <span>April 24-26, 2026</span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-gray-400">
              <MapPin className="h-4 w-4 text-[#d4af37]" />
              <span>Misty Hills Coffee Estate Grounds</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleDownload}
            className="flex-1 bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-extrabold py-4 px-6 rounded-xl transition duration-200 flex items-center justify-center space-x-2"
          >
            <Download className="h-5 w-5" />
            <span>Download Pass (PNG)</span>
          </button>
          
          <a
            href={getWhatsAppShareUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-[#0f2d18] border border-[#163c23] hover:border-[#d4af37]/60 text-white font-bold py-4 px-6 rounded-xl transition duration-200 flex items-center justify-center space-x-2"
          >
            <ExternalLink className="h-5 w-5 text-[#d4af37]" />
            <span>Share via WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Right Column: Pass Preview */}
      <div className="lg:col-span-6 flex flex-col items-center">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Official Digital Pass Preview</span>
        <div className="w-full max-w-[340px] aspect-[4/5] bg-[#07170e] border border-[#d4af37]/40 rounded-2xl overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.6)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={coupon.couponImageUrl}
            alt={`Pass ${formattedNumber}`}
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}

// Root Component enclosing the Content with a Suspense boundary
export default function Success() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex flex-col justify-between">
      
      {/* Header */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition duration-200 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </Link>
          <div className="flex items-center space-x-2">
            <Leaf className="h-5 w-5 text-[#d4af37]" />
            <span className="font-extrabold tracking-wider text-white text-md">SAKLESHPUR<span className="text-[#d4af37]">FEST</span></span>
          </div>
        </div>
      </header>

      {/* Content wrapper */}
      <main className="flex-grow max-w-4xl w-full mx-auto px-6 py-12 relative z-10 flex flex-col justify-center">
        <Suspense fallback={
          <div className="text-center py-12 space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-[#d4af37] mx-auto" />
            <p className="text-sm text-gray-400">Loading order details...</p>
          </div>
        }>
          <SuccessContent />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-6 text-center text-xs text-gray-500">
        <div className="max-w-md mx-auto flex justify-center space-x-6 mb-2">
          <Link href="/terms" className="hover:text-[#d4af37]">Terms</Link>
          <Link href="/privacy" className="hover:text-[#d4af37]">Privacy</Link>
          <Link href="/refund" className="hover:text-[#d4af37]">Refunds</Link>
          <Link href="/contact" className="hover:text-[#d4af37]">Contact</Link>
        </div>
        <div>&copy; {new Date().getFullYear()} Sakleshpur Fest.</div>
      </footer>
    </div>
  );
}
