import Link from 'next/link';
import { supabaseAdmin } from '@/lib/supabase/server';
import { Calendar, MapPin, Coffee, Users, ShieldCheck, Ticket, Award, Leaf } from 'lucide-react';

export const revalidate = 0; // Disable static rendering for real-time inventory count

export default async function Home() {
  let soldCount = 0;
  let remaining = 1000;

  try {
    const { count } = await supabaseAdmin
      .from('coupons')
      .select('*', { count: 'exact', head: true })
      .eq('payment_status', 'PAID');

    soldCount = count || 0;
    remaining = Math.max(0, 1000 - soldCount);
  } catch (error) {
    console.error('Failed to fetch live inventory:', error);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200">
      
      {/* 1. Navbar */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Leaf className="h-6 width-6 text-[#d4af37]" />
            <span className="font-extrabold text-xl tracking-wider text-white">SAKLESHPUR<span className="text-[#d4af37]">FEST</span></span>
          </div>
          <Link 
            href="/buy" 
            className="hidden sm:inline-flex items-center space-x-2 bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-bold py-2.5 px-6 rounded-full transition duration-300 shadow-[0_4px_20px_rgba(212,175,55,0.2)]"
          >
            <Ticket className="h-4 w-4" />
            <span>Buy Pass</span>
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative py-20 lg:py-32 px-6 overflow-hidden">
        {/* Background Decorative Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-[#163a23]/30 pointer-events-none blur-sm" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-[#163a23]/10 pointer-events-none blur-sm" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 bg-[#0c2415] border border-[#d4af37]/40 px-4 py-2 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-xs font-semibold tracking-widest text-[#ffd700] uppercase">Official Registrations Open</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white mb-6 leading-tight">
            Escape to the <span className="bg-gradient-to-r from-[#d4af37] via-[#fff1a8] to-[#aa771c] bg-clip-text text-transparent">Green Hills</span> of Sakleshpur
          </h1>
          
          <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Experience the third annual Coffee, Adventure &amp; Cultural Fest in the heart of Karnataka's evergreen Western Ghats. Nature walks, live concerts, and premium local coffee.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link 
              href="/buy" 
              className="w-full sm:w-auto inline-flex justify-center items-center space-x-3 bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] text-lg font-extrabold py-4 px-10 rounded-full transition duration-300 transform hover:-translate-y-0.5 shadow-[0_8px_30px_rgba(212,175,55,0.3)]"
            >
              <Ticket className="h-5 w-5" />
              <span>Get Your Digital Pass</span>
            </Link>
            <a 
              href="#details" 
              className="w-full sm:w-auto inline-flex justify-center items-center space-x-2 border border-[#1d482c] hover:border-[#d4af37]/60 bg-[#07190e]/40 text-gray-300 font-bold py-4 px-10 rounded-full transition duration-300"
            >
              <span>Explore Schedule</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Date & Venue Details Grid */}
      <section id="details" className="max-w-5xl mx-auto px-6 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#081a10] border border-[#163a23] p-8 rounded-2xl flex items-start space-x-4">
            <Calendar className="h-8 w-8 text-[#d4af37] shrink-0" />
            <div>
              <h3 className="font-extrabold text-white text-lg mb-1">Date &amp; Schedule</h3>
              <p className="text-sm text-gray-400">April 24 - April 26, 2026</p>
              <p className="text-xs text-[#ffd700] mt-1">3 Days of Festivities</p>
            </div>
          </div>

          <div className="bg-[#081a10] border border-[#163a23] p-8 rounded-2xl flex items-start space-x-4">
            <MapPin className="h-8 w-8 text-[#d4af37] shrink-0" />
            <div>
              <h3 className="font-extrabold text-white text-lg mb-1">Festival Venue</h3>
              <p className="text-sm text-gray-400">Misty Hills Coffee Estate Grounds</p>
              <p className="text-xs text-[#ffd700] mt-1">Sakleshpur, Karnataka, India</p>
            </div>
          </div>

          <div className="bg-[#081a10] border border-[#163a23] p-8 rounded-2xl flex items-start space-x-4">
            <Award className="h-8 w-8 text-[#d4af37] shrink-0" />
            <div>
              <h3 className="font-extrabold text-white text-lg mb-1">Standard Price</h3>
              <p className="text-sm text-gray-400">₹100 INR Per Person</p>
              <p className="text-xs text-[#ffd700] mt-1">Includes High-Res Digital Pass</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Ticket Price & Inventory Counter Section */}
      <section className="max-w-4xl mx-auto px-6 py-12 relative z-10">
        <div className="bg-gradient-to-br from-[#0c2415] to-[#040e08] border-2 border-[#d4af37]/60 rounded-3xl p-8 sm:p-12 shadow-[0_15px_40px_rgba(0,0,0,0.5)]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">Limited Availability</h2>
              <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6">
                To preserve the estate ecosystem, attendance is strictly capped at 1,000 visitors. Secure your pass online to avoid missing out. Digital passes will be generated immediately and emailed to you.
              </p>

              {/* Live Count Indicator */}
              <div className="flex items-center space-x-4 bg-[#05110a] border border-[#163d24] px-6 py-4 rounded-2xl">
                <Users className="h-6 w-6 text-[#d4af37]" />
                <div>
                  <div className="text-2xl font-black text-white">{remaining.toLocaleString()} / 1,000</div>
                  <div className="text-xs text-[#ffd700] font-bold uppercase tracking-wider">Passes Remaining</div>
                </div>
              </div>
            </div>

            <div className="bg-[#05110a] border border-[#1d482c] rounded-2xl p-8 text-center flex flex-col justify-between h-full">
              <div>
                <span className="text-sm font-semibold tracking-widest text-gray-500 uppercase block mb-1">Single Entry Ticket</span>
                <span className="text-5xl font-black text-white block mb-2">₹100 <span className="text-sm text-gray-400 font-medium">INR</span></span>
                <p className="text-xs text-gray-500 mb-6">Inclusive of entry, coffee tasting card, and basic amenities.</p>
              </div>

              {remaining > 0 ? (
                <Link
                  href="/buy"
                  className="w-full bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-extrabold py-4 rounded-xl transition duration-300 shadow-md transform hover:-translate-y-0.5"
                >
                  Buy Pass Now
                </Link>
              ) : (
                <button
                  disabled
                  className="w-full bg-red-950/40 border border-red-900/60 text-red-500 font-extrabold py-4 rounded-xl cursor-not-allowed"
                >
                  Sold Out
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Key Highlights */}
      <section className="max-w-5xl mx-auto px-6 py-16 relative z-10">
        <h2 className="text-center text-3xl font-extrabold text-white mb-12">Festival Highlights</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[#040e08]/60 border border-[#163a23]/60 p-6 rounded-2xl text-center">
            <Coffee className="h-10 w-10 text-[#d4af37] mx-auto mb-4" />
            <h3 className="font-bold text-white mb-2">Artisanal Coffee</h3>
            <p className="text-xs text-gray-400">Sample fresh, single-origin Arabica &amp; Robusta coffee brewed by local estate experts.</p>
          </div>
          <div className="bg-[#040e08]/60 border border-[#163a23]/60 p-6 rounded-2xl text-center">
            <Leaf className="h-10 w-10 text-[#d4af37] mx-auto mb-4" />
            <h3 className="font-bold text-white mb-2">Trekking Trails</h3>
            <p className="text-xs text-gray-400">Discover misty pathways and private waterfalls in guided estate trails.</p>
          </div>
          <div className="bg-[#040e08]/60 border border-[#163a23]/60 p-6 rounded-2xl text-center">
            <Users className="h-10 w-10 text-[#d4af37] mx-auto mb-4" />
            <h3 className="font-bold text-white mb-2">Folk Performances</h3>
            <p className="text-xs text-gray-400">Witness the rich cultural dance and musical folklore of Malnad region.</p>
          </div>
          <div className="bg-[#040e08]/60 border border-[#163a23]/60 p-6 rounded-2xl text-center">
            <ShieldCheck className="h-10 w-10 text-[#d4af37] mx-auto mb-4" />
            <h3 className="font-bold text-white mb-2">Digital Pass Security</h3>
            <p className="text-xs text-gray-400">Secure entry verification with cryptographically generated QR-codes.</p>
          </div>
        </div>
      </section>

      {/* 6. Footer & Static Links */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-12 relative z-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Leaf className="h-5 w-5 text-[#d4af37]" />
              <span className="font-bold text-white">SAKLESHPUR FEST</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">
              Organized by Malnad Tourism Board to showcase the finest organic coffee and scenic beauty of Western Ghats.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><Link href="/buy" className="hover:text-[#ffd700]">Buy Pass</Link></li>
              <li><a href="#details" className="hover:text-[#ffd700]">Schedule</a></li>
              <li><Link href="/contact" className="hover:text-[#ffd700]">Support Desk</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Legal Terms</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li><Link href="/terms" className="hover:text-[#ffd700]">Terms &amp; Conditions</Link></li>
              <li><Link href="/privacy" className="hover:text-[#ffd700]">Privacy Policy</Link></li>
              <li><Link href="/refund" className="hover:text-[#ffd700]">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Contact Info</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              Misty Hills Estate Road,<br />
              Sakleshpur, Karnataka - 577134<br />
              <span className="text-gray-500">Email:</span> support@sakleshpurfest.in
            </p>
          </div>
        </div>
        
        <div className="text-center text-xs text-gray-600 border-t border-[#163a23]/30 mt-8 pt-6">
          &copy; {new Date().getFullYear()} Sakleshpur Fest. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
