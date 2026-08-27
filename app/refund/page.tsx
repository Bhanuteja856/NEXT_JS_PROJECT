import Link from 'next/link';
import { ArrowLeft, Leaf } from 'lucide-react';

export default function RefundPage() {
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
        <h1 className="text-3xl font-black text-white border-b border-[#1d482c] pb-4">Cancellation &amp; Refund Policy</h1>
        
        <div className="space-y-6 text-sm text-gray-400 leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">1. Non-Refundable Tickets</h3>
            <p>
              Due to the limited availability of only 1,000 passes for Sakleshpur Fest 2026, **all ticket pass sales are final and non-refundable**. Once a digital pass is successfully generated, it cannot be returned or cancelled for cash.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">2. Event Cancellation or Postponement</h3>
            <p>
              In the rare event that the festival is postponed or cancelled due to force majeure (e.g., severe natural disasters or government orders), tickets will automatically remain valid for the rescheduled dates. If the event is canceled entirely with no reschedule date, full refunds will be initiated via Razorpay back to your original payment source within 7-10 working days.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-white font-bold text-lg">3. No-Show &amp; Entry Issues</h3>
            <p>
              Failure to attend the event (No-Show) does not qualify for refunds. If you have trouble scanning your QR code at the gate, please visit the on-site support help desk where volunteers can verify your reservation via your secure pass code or payment ID.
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
