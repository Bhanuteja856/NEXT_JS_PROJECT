'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Leaf, ArrowLeft, Loader2, ShieldCheck, CreditCard, Ticket } from 'lucide-react';

interface FormErrors {
  name?: string;
  mobile?: string;
  email?: string;
  global?: string;
}

export default function BuyPass() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSoldOut, setIsSoldOut] = useState(false);

  // Check inventory on mount
  useEffect(() => {
    const checkInventory = async () => {
      try {
        const res = await fetch('/api/tickets/count');
        const data = await res.json();
        if (data.success && data.remaining <= 0) {
          setIsSoldOut(true);
        }
      } catch (err) {
        console.error('Failed to check live inventory count:', err);
      }
    };
    checkInventory();
  }, []);

  // Client-side quick input validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters.';
    }
    
    if (!/^\d{10}$/.test(mobile)) {
      newErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    setErrors({});

    try {
      if (!razorpayLoaded || !(window as any).Razorpay) {
        throw new Error('Payment gateway is loading. Please try again in a few seconds.');
      }

      // 1. Contact Backend API to Create Razorpay Order
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, mobile, email }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize booking.');
      }

      // 2. Open Razorpay Checkout Dialog
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Sakleshpur Fest 2026',
        description: 'Official Entry Pass Registration',
        order_id: data.orderId,
        prefill: {
          name: name,
          email: email,
          contact: mobile,
        },
        theme: {
          color: '#07170e', // Dark forest green theme matching branding
        },
        handler: function (response: any) {
          // Success! Redirect to verification/download screen
          setLoading(true);
          router.push(`/success?payment_id=${response.razorpay_payment_id}`);
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.open();
    } catch (err: any) {
      console.error(err);
      setErrors({ global: err.message || 'Something went wrong. Please try again.' });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex flex-col justify-between">
      
      {/* Dynamic script injection of Razorpay */}
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
        onError={() => console.error('Failed to load Razorpay SDK.')}
      />

      {/* Header */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition duration-200 text-sm font-semibold">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center space-x-2">
            <Leaf className="h-5 w-5 text-[#d4af37]" />
            <span className="font-extrabold tracking-wider text-white text-md">SAKLESHPUR<span className="text-[#d4af37]">FEST</span></span>
          </div>
        </div>
      </header>

      {/* Main Checkout Container */}
      <main className="flex-grow flex items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-md bg-[#081a10] border border-[#1d482c] rounded-3xl p-8 shadow-[0_15px_30px_rgba(0,0,0,0.5)]">
          <div className="text-center mb-8">
            <div className="h-12 w-12 rounded-2xl bg-[#0d2417] border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-4">
              <Ticket className="h-6 w-6 text-[#d4af37]" />
            </div>
            <h2 className="text-2xl font-black text-white">Secure Registration</h2>
            <p className="text-xs text-gray-400 mt-2">Enter details to generate your digital festival coupon pass.</p>
          </div>

          {errors.global && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-400 text-xs p-4 rounded-xl mb-6 text-center font-semibold">
              {errors.global}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Name Input */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Gudi Bhanu Teja"
                disabled={loading}
                className="w-full bg-[#040e08] border border-[#163d24] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200"
              />
              {errors.name && <p className="text-red-400 text-xs mt-1 font-medium">{errors.name}</p>}
            </div>

            {/* Mobile Input */}
            <div>
              <label htmlFor="mobile" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Mobile Number</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold text-sm">+91</span>
                <input
                  id="mobile"
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  disabled={loading}
                  className="w-full bg-[#040e08] border border-[#163d24] rounded-xl pl-14 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200"
                />
              </div>
              {errors.mobile && <p className="text-red-400 text-xs mt-1 font-medium">{errors.mobile}</p>}
            </div>

            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="bhanu@gmail.com"
                disabled={loading}
                className="w-full bg-[#040e08] border border-[#163d24] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200"
              />
              {errors.email && <p className="text-red-400 text-xs mt-1 font-medium">{errors.email}</p>}
            </div>

            {/* Price Details */}
            <div className="border-t border-[#163d24] pt-4 mt-6">
              <div className="flex justify-between items-center text-sm font-semibold text-gray-400">
                <span>Entry Pass (x1)</span>
                <span className="text-white">₹100.00 INR</span>
              </div>
            </div>

            {/* Submit Button */}
            {isSoldOut ? (
              <div className="bg-red-950/40 border border-red-900/60 text-red-500 font-extrabold py-4 px-6 rounded-xl text-center text-sm uppercase tracking-wider">
                Sold Out: Tickets are Full!
              </div>
            ) : (
              <button
                type="submit"
                disabled={loading || !razorpayLoaded}
                className="w-full bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-extrabold py-4 rounded-xl transition duration-300 flex items-center justify-center space-x-2 disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_4px_15px_rgba(212,175,55,0.15)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-5 w-5" />
                    <span>Pay &amp; Register (₹100)</span>
                  </>
                )}
              </button>
            )}
          </form>

          {/* Secure transaction notice */}
          <div className="flex items-center justify-center space-x-2 text-[10px] text-gray-500 mt-6 uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4 text-[#d4af37]" />
            <span>Secured by Razorpay • Instant Delivery</span>
          </div>
        </div>
      </main>

      {/* Footer Links */}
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
