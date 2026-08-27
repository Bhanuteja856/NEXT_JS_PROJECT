'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Leaf, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Lock, 
  Loader2, 
  Calendar, 
  MapPin, 
  Clock, 
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

interface CouponData {
  id: string;
  coupon_number: number;
  coupon_code: string;
  customer_name: string;
  coupon_status: string;
  created_at: string;
}

interface VerifyClientProps {
  code: string;
  initialCoupon: CouponData | null;
  dbError: string | null;
}

/**
 * Mask attendee name for privacy.
 * E.g., "Gudi Bhanu Teja" -> "G**i B***u T**a"
 */
function maskName(name: string): string {
  if (!name) return '';
  return name
    .split(' ')
    .map((word) => {
      if (word.length <= 2) return word[0] + '*';
      return word[0] + '*'.repeat(word.length - 2) + word[word.length - 1];
    })
    .join(' ');
}

export default function VerifyClient({ code, initialCoupon, dbError }: VerifyClientProps) {
  const [coupon, setCoupon] = useState<CouponData | null>(initialCoupon);
  const [adminSecret, setAdminSecret] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(dbError);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSecret.trim()) {
      setError('Please enter the Admin Secret Key.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await fetch('/api/verify/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code, adminSecret }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete check-in.');
      }

      setSuccessMessage(data.message);
      
      // Update local state to REDEEMED
      if (coupon) {
        setCoupon({
          ...coupon,
          coupon_status: 'REDEEMED',
        });
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Verification redemption error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const formattedNumber = coupon ? `#${String(coupon.coupon_number).padStart(4, '0')}` : '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex flex-col justify-between">
      
      {/* Header */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md py-4 px-6 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Leaf className="h-5 w-5 text-[#d4af37]" />
            <span className="font-extrabold tracking-wider text-white text-md">SAKLESHPUR<span className="text-[#d4af37]">FEST</span></span>
          </div>
          <span className="text-xs font-bold text-gray-400 bg-[#0c2415] px-3 py-1 border border-[#163c23] rounded-full uppercase tracking-wider">On-Ground Gate Scanner</span>
        </div>
      </header>

      {/* Main Validation Console */}
      <main className="flex-grow flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-md bg-[#081a10] border border-[#1d482c] rounded-3xl p-8 shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
          
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-xl font-black text-white">Ticket Verification</h2>
            <p className="text-xs text-gray-500 mt-1">Code: <span className="font-mono font-bold text-[#ffd700]">{code}</span></p>
          </div>

          {/* Validation Error / Success Messages */}
          {error && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-400 text-xs p-4 rounded-xl mb-6 text-center font-semibold flex items-center justify-center space-x-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 text-xs p-4 rounded-xl mb-6 text-center font-semibold flex items-center justify-center space-x-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* 1. NOT FOUND / INVALID STATUS (RED CARD) */}
          {!coupon ? (
            <div className="border border-red-500/40 bg-red-950/20 rounded-2xl p-6 text-center space-y-4">
              <XCircle className="h-16 w-16 text-red-500 mx-auto" />
              <div>
                <span className="bg-red-500/20 text-red-400 text-xs font-black uppercase px-3 py-1 rounded-full tracking-wider">Invalid / Fake Pass</span>
                <h3 className="text-lg font-bold text-white mt-3">Pass Not Found</h3>
                <p className="text-xs text-gray-400 mt-2">
                  This coupon code does not exist in our database. It may be forged or entered incorrectly. Do not admit entry!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* 2. VALID PASS STATUS (GREEN CARD) */}
              {coupon.coupon_status === 'VALID' && (
                <div className="border border-emerald-500/40 bg-emerald-950/20 rounded-2xl p-6 text-center space-y-4">
                  <CheckCircle2 className="h-16 w-16 text-emerald-400 mx-auto animate-pulse" />
                  <div>
                    <span className="bg-emerald-500/20 text-emerald-400 text-xs font-black uppercase px-3 py-1 rounded-full tracking-wider">Valid Pass</span>
                    <h3 className="text-2xl font-black text-white mt-3">{formattedNumber}</h3>
                    <p className="text-md font-bold text-gray-300 mt-2">{maskName(coupon.customer_name)}</p>
                  </div>
                  
                  <div className="border-t border-emerald-500/20 pt-4 grid grid-cols-1 gap-2 text-left text-xs text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-[#d4af37]" />
                      <span>Sakleshpur Fest 2026</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-[#d4af37]" />
                      <span>Issued: {new Date(coupon.created_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. REDEEMED / USED PASS STATUS (YELLOW CARD) */}
              {coupon.coupon_status === 'REDEEMED' && (
                <div className="border border-amber-500/40 bg-amber-950/20 rounded-2xl p-6 text-center space-y-4">
                  <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto" />
                  <div>
                    <span className="bg-amber-500/20 text-amber-400 text-xs font-black uppercase px-3 py-1 rounded-full tracking-wider">Already Used</span>
                    <h3 className="text-2xl font-black text-white mt-3">{formattedNumber}</h3>
                    <p className="text-md font-bold text-gray-300 mt-2">{maskName(coupon.customer_name)}</p>
                    <p className="text-xs text-red-400 mt-2 font-semibold">
                      Alert: This pass has already been scanned and redeemed! Do not allow duplicate check-in.
                    </p>
                  </div>

                  <div className="border-t border-amber-500/20 pt-4 grid grid-cols-1 gap-2 text-left text-xs text-gray-400">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-[#d4af37]" />
                      <span>Sakleshpur Fest 2026</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-[#d4af37]" />
                      <span>Scanned: {new Date().toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. OTHER CANCELLED / EXPIRED STATUSES */}
              {coupon.coupon_status !== 'VALID' && coupon.coupon_status !== 'REDEEMED' && (
                <div className="border border-red-500/30 bg-red-950/10 rounded-2xl p-6 text-center space-y-4">
                  <XCircle className="h-16 w-16 text-red-500 mx-auto" />
                  <div>
                    <span className="bg-red-500/20 text-red-400 text-xs font-black uppercase px-3 py-1 rounded-full tracking-wider">{coupon.coupon_status}</span>
                    <h3 className="text-lg font-bold text-white mt-3">{formattedNumber}</h3>
                    <p className="text-xs text-red-400 mt-2 font-semibold">
                      This pass has been cancelled or invalidated. Entry Denied!
                    </p>
                  </div>
                </div>
              )}

              {/* Check-In Form (Only for VALID passes) */}
              {coupon.coupon_status === 'VALID' && (
                <form onSubmit={handleRedeem} className="border-t border-[#163d24] pt-6 space-y-4">
                  <div className="text-left">
                    <label htmlFor="adminSecret" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                      Volunteer Admin Key
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                      <input
                        id="adminSecret"
                        type="password"
                        required
                        value={adminSecret}
                        onChange={(e) => setAdminSecret(e.target.value)}
                        placeholder="••••••••••••"
                        disabled={loading}
                        className="w-full bg-[#040e08] border border-[#163d24] rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#10b981] hover:bg-[#059669] text-[#07170e] font-extrabold py-3.5 rounded-xl transition duration-200 flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Validating Check-in...</span>
                      </>
                    ) : (
                      <>
                        <span>Approve Entry &amp; Check-In</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

            </div>
          )}

          {/* Reset / Scanner instructions */}
          <p className="text-[10px] text-gray-500 text-center mt-8 uppercase tracking-widest leading-relaxed">
            MALNAD TOURISM gate scan console • Powered by Supabase
          </p>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-4 text-center text-xs text-gray-600">
        &copy; {new Date().getFullYear()} Sakleshpur Fest Gate Management System.
      </footer>
    </div>
  );
}
