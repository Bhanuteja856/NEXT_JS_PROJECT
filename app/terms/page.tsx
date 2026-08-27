import Link from 'next/link';
import { ArrowLeft, Leaf } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md py-4 px-6 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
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

      {/* Main Content */}
      <main className="flex-grow max-w-3xl w-full mx-auto px-6 py-12 relative z-10 space-y-8">
        <h1 className="text-3xl font-black text-white border-b border-[#1d482c] pb-4">Terms &amp; Conditions</h1>
        
        <div className="space-y-6 text-sm text-gray-400 leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">1. Agreement to Terms</h3>
            <p>
              By purchasing a digital pass or registering for Sakleshpur Fest 2026, you agree to comply with and be bound by these Terms and Conditions. Please review them carefully before making a purchase.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">2. Digital Pass Issuance</h3>
            <p>
              Tickets are issued cryptographically as a digital pass with a unique QR code and security code. Each pass grants single-person entry to the Mist Hills Estate Grounds during festival hours. Duplicate copies of the pass will not be honored, and the system registers check-ins atomically.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">3. User Conduct</h3>
            <p>
              Attendees are expected to respect the host estate, coffee plantations, and wildlife. Littering, pluck of coffee beans without supervision, or trespassing outside the designated festival bounds is strictly prohibited. Security reserves the right to evict attendees violating code of conduct.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">4. Age Restrictions &amp; Liabilities</h3>
            <p>
              Children below 5 years enter free under parental supervision. Malnad Tourism Board and associated coffee estate hosts hold zero liability for any personal injury, loss of property, or weather-induced inconveniences during the event.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-6 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} Sakleshpur Fest. All rights reserved.
      </footer>
    </div>
  );
}
