import Link from 'next/link';
import { ArrowLeft, Leaf } from 'lucide-react';

export default function PrivacyPage() {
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
        <h1 className="text-3xl font-black text-white border-b border-[#1d482c] pb-4">Privacy Policy</h1>
        
        <div className="space-y-6 text-sm text-gray-400 leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">1. Data We Collect</h3>
            <p>
              When you purchase a pass, we collect your Full Name, Mobile Number, and Email Address. This information is required to generate your customized digital ticket pass and dispatch email confirmations.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">2. Security &amp; Column Privacy</h3>
            <p>
              Your contact details are stored securely in our database. We have implemented Row-Level Security (RLS) policies and revoked public column access to customer names, emails, and phone numbers. When security staff scans your pass at the gate, your name is masked (e.g. `G**i B***u T**a`) to safeguard your identity.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">3. Payment Information</h3>
            <p>
              All payment transactions are handled directly through Razorpay API integration. We do not collect or store credit card numbers, net-banking logins, or UPI pins on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">4. Communication</h3>
            <p>
              We will only use your contact information to send transaction receipts, ticket passes, and essential festival updates. We do not sell or share your data with third-party advertising companies.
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
