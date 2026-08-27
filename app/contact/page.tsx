import Link from 'next/link';
import { ArrowLeft, Leaf, Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function ContactPage() {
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
        <h1 className="text-3xl font-black text-white border-b border-[#1d482c] pb-4">Contact Support</h1>

        <p className="text-sm text-gray-400 leading-relaxed">
          Need help with your booking, ticket pass download, or have queries about reaching the venue? Connect with our Malnad Tourism help desk through any of the channels below.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          {/* Email Support Card */}
          <div className="bg-[#081a10] border border-[#163a23] p-6 rounded-2xl flex items-start space-x-4">
            <Mail className="h-6 w-6 text-[#d4af37] shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-white mb-1">Email Queries</h4>
              <a href="mailto:support@sakleshpurfest.in" className="text-sm text-[#ffd700] hover:underline block">support@sakleshpurfest.in</a>
              <p className="text-xs text-gray-500 mt-2">Response within 24 hours</p>
            </div>
          </div>

          {/* Phone Support Card */}
          <div className="bg-[#081a10] border border-[#163a23] p-6 rounded-2xl flex items-start space-x-4">
            <Phone className="h-6 w-6 text-[#d4af37] shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-white mb-1">Helpline Desk</h4>
              <p className="text-sm text-[#ffd700] font-bold">+91 99084 91475</p>
              <p className="text-xs text-gray-500 mt-2">Hours: 9:00 AM - 6:00 PM</p>
            </div>
          </div>

          {/* Venue Card */}
          <div className="bg-[#081a10] border border-[#163a23] p-6 rounded-2xl flex items-start space-x-4 md:col-span-2">
            <MapPin className="h-6 w-6 text-[#d4af37] shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-white mb-1">Festival Venue Address</h4>
              <p className="text-sm text-gray-400">
                Misty Hills Estate Grounds, Mist Estate Road,<br />
                Sakleshpur, Hassan District, Karnataka - 577134
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-6 text-center text-xs text-gray-500">
        &copy; {new Date().getFullYear()} Sakleshpur Fest. All rights reserved.
      </footer>
    </div>
  );
}
