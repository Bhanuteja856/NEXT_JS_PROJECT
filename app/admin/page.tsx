'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Leaf, 
  Lock, 
  Loader2, 
  Download, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Search, 
  Ticket, 
  DollarSign, 
  Users, 
  HelpCircle,
  Eye,
  RefreshCw
} from 'lucide-react';

interface Coupon {
  id: string;
  coupon_number: number;
  coupon_code: string;
  customer_name: string;
  mobile: string;
  email: string;
  payment_id: string;
  payment_amount: number;
  payment_status: string;
  coupon_status: string;
  created_at: string;
  coupon_image_url: string;
}

export default function AdminDashboard() {
  const [adminSecret, setAdminSecret] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Load secret from localStorage if it exists
  useEffect(() => {
    const savedSecret = localStorage.getItem('sakleshpur_admin_secret');
    if (savedSecret) {
      setAdminSecret(savedSecret);
      verifyAndLoad(savedSecret);
    }
  }, []);

  const verifyAndLoad = async (secret: string) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await fetch(`/api/admin/coupons?adminSecret=${encodeURIComponent(secret)}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed.');
      }

      setCoupons(data.coupons);
      setIsAuthenticated(true);
      localStorage.setItem('sakleshpur_admin_secret', secret);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Failed to authenticate admin session.');
      setIsAuthenticated(false);
      localStorage.removeItem('sakleshpur_admin_secret');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminSecret.trim()) return;
    verifyAndLoad(adminSecret);
  };

  const handleLogout = () => {
    localStorage.removeItem('sakleshpur_admin_secret');
    setIsAuthenticated(false);
    setCoupons([]);
    setAdminSecret('');
  };

  const handleAction = async (couponId: string, action: 'check-in' | 'cancel') => {
    if (action === 'cancel' && !window.confirm('Are you absolutely sure you want to CANCEL this digital pass? This cannot be undone.')) {
      return;
    }

    setActionLoadingId(couponId);
    try {
      const res = await fetch('/api/admin/actions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, couponId, adminSecret }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to perform action.');
      }

      // Refresh list
      await verifyAndLoad(adminSecret);
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoadingId(null);
    }
  };

  // CSV Export Trigger
  const handleDownloadCSV = () => {
    if (coupons.length === 0) return;
    
    const headers = [
      'Coupon Number',
      'Coupon Code',
      'Attendee Name',
      'Mobile',
      'Email',
      'Payment ID',
      'Payment Amount (INR)',
      'Payment Status',
      'Coupon Status',
      'Registered At'
    ];

    const rows = coupons.map((c) => [
      c.coupon_number,
      c.coupon_code,
      c.customer_name,
      c.mobile,
      c.email,
      c.payment_id,
      c.payment_amount,
      c.payment_status,
      c.coupon_status,
      new Date(c.created_at).toLocaleString()
    ]);

    const csvContent = 
      'data:text/csv;charset=utf-8,\uFEFF' + 
      [headers.join(','), ...rows.map((row) => row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SakleshpurFest2026_Attendees_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamic Metrics Computations
  const totalPaidCount = coupons.filter(c => c.payment_status === 'PAID').length;
  const totalRevenue = coupons.filter(c => c.payment_status === 'PAID').reduce((sum, c) => sum + Number(c.payment_amount), 0);
  const remainingInventory = Math.max(0, 1000 - totalPaidCount);
  
  const checkedInCount = coupons.filter(c => c.coupon_status === 'REDEEMED').length;
  const unusedValidCount = coupons.filter(c => c.coupon_status === 'VALID').length;

  // Real-time local Search & Status filter mapping
  const filteredCoupons = coupons.filter((c) => {
    const term = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      !term ||
      String(c.coupon_number).includes(term) ||
      c.coupon_code.toLowerCase().includes(term) ||
      c.customer_name.toLowerCase().includes(term) ||
      c.mobile.includes(term) ||
      c.payment_id.toLowerCase().includes(term);

    const matchesStatus = 
      statusFilter === 'ALL' ||
      c.coupon_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // 1. Password/Authentication Prompt Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#081a10] border border-[#1d482c] rounded-3xl p-8 shadow-[0_15px_30px_rgba(0,0,0,0.5)]">
          <div className="text-center mb-8">
            <div className="h-12 w-12 rounded-2xl bg-[#0d2417] border border-[#d4af37]/30 flex items-center justify-center mx-auto mb-4">
              <Lock className="h-6 w-6 text-[#d4af37]" />
            </div>
            <h2 className="text-2xl font-black text-white">Organizer Portal</h2>
            <p className="text-xs text-gray-400 mt-2">Enter your Admin Secret Key to access database metrics.</p>
          </div>

          {authError && (
            <div className="bg-red-950/40 border border-red-900/60 text-red-400 text-xs p-4 rounded-xl mb-6 text-center font-semibold">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="secret" className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Admin Secret</label>
              <input
                id="secret"
                type="password"
                required
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="••••••••••••••••"
                disabled={loading}
                className="w-full bg-[#040e08] border border-[#163d24] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#d4af37] to-[#aa771c] hover:from-[#e5c158] hover:to-[#c68e28] text-[#07170e] font-extrabold py-4 rounded-xl transition duration-300 flex items-center justify-center space-x-2 disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Access Console</span>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. Full Admin Dashboard Console
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#06140c] via-[#020704] to-black text-gray-200 flex flex-col justify-between">
      
      {/* Header */}
      <header className="border-b border-[#12301c] bg-[#06140c]/80 backdrop-blur-md py-4 px-6 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Leaf className="h-5 w-5 text-[#d4af37]" />
            <span className="font-extrabold tracking-wider text-white text-md">SAKLESHPUR<span className="text-[#d4af37]">FEST</span></span>
            <span className="text-[10px] font-bold text-[#d4af37] bg-[#1a3821] px-2 py-0.5 border border-[#2b5837] rounded uppercase">Admin</span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => verifyAndLoad(adminSecret)}
              className="p-2 border border-[#163c23] bg-[#040f09] hover:bg-[#0b2416] rounded-lg text-gray-400 hover:text-white transition"
              title="Refresh Data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#d4af37]' : ''}`} />
            </button>
            <button
              onClick={handleLogout}
              className="text-xs font-bold text-red-400 hover:text-red-300 border border-red-950 bg-red-950/20 px-4 py-2 rounded-xl transition"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      {/* Console Content */}
      <main className="max-w-6xl w-full mx-auto px-6 py-8 flex-grow space-y-8">
        
        {/* Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#081a10] border border-[#1d482c] p-6 rounded-2xl">
            <div className="flex justify-between items-center text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Passes Sold</span>
              <Ticket className="h-5 w-5 text-[#d4af37]" />
            </div>
            <div className="text-2xl font-black text-white">{totalPaidCount} <span className="text-xs text-gray-500 font-normal">/ 1,000</span></div>
          </div>

          <div className="bg-[#081a10] border border-[#1d482c] p-6 rounded-2xl">
            <div className="flex justify-between items-center text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Revenue</span>
              <DollarSign className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-emerald-400">₹{(totalRevenue).toLocaleString()}</div>
          </div>

          <div className="bg-[#081a10] border border-[#1d482c] p-6 rounded-2xl">
            <div className="flex justify-between items-center text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Remaining</span>
              <Users className="h-5 w-5 text-[#ffd700]" />
            </div>
            <div className="text-2xl font-black text-white">{remainingInventory}</div>
          </div>

          <div className="bg-[#081a10] border border-[#1d482c] p-6 rounded-2xl col-span-2 md:col-span-1">
            <div className="flex justify-between items-center text-gray-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Gate Check-in</span>
              <CheckCircle className="h-5 w-5 text-[#10b981]" />
            </div>
            <div className="text-xl font-black text-white">
              {checkedInCount} <span className="text-xs text-gray-500 font-normal">checked-in</span>
            </div>
            <div className="text-[10px] text-gray-400 mt-1">{unusedValidCount} unused active passes</div>
          </div>
        </div>

        {/* Directory Controls */}
        <div className="bg-[#081a10] border border-[#1d482c] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search No, Code, Name, Mobile, or Payment ID..."
                className="w-full bg-[#040e08] border border-[#163d24] rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-[#d4af37] transition duration-200 text-sm"
              />
            </div>

            <div className="flex items-center space-x-3">
              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#040e08] border border-[#163d24] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#d4af37]"
              >
                <option value="ALL">All Passes</option>
                <option value="VALID">Valid Passes</option>
                <option value="REDEEMED">Checked-In</option>
                <option value="CANCELLED">Cancelled</option>
              </select>

              <button
                onClick={handleDownloadCSV}
                disabled={coupons.length === 0}
                className="bg-[#0e2719] border border-[#1d482c] hover:border-[#d4af37]/60 text-white text-sm font-bold py-3 px-6 rounded-xl transition flex items-center space-x-2 disabled:opacity-40"
              >
                <Download className="h-4 w-4 text-[#d4af37]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Database Entries Table */}
          <div className="overflow-x-auto rounded-xl border border-[#163d24]">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-[#05110a] text-gray-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6 border-b border-[#163d24]">Pass No</th>
                  <th className="py-4 px-6 border-b border-[#163d24]">Attendee</th>
                  <th className="py-4 px-6 border-b border-[#163d24]">Contact Info</th>
                  <th className="py-4 px-6 border-b border-[#163d24]">Payment Details</th>
                  <th className="py-4 px-6 border-b border-[#163d24]">Pass Status</th>
                  <th className="py-4 px-6 border-b border-[#163d24] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#163d24] bg-[#081a10]">
                {filteredCoupons.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-6 text-center text-gray-500 font-semibold">
                      No matching registration records found.
                    </td>
                  </tr>
                ) : (
                  filteredCoupons.map((c) => {
                    const formattedNum = `#${String(c.coupon_number).padStart(4, '0')}`;
                    return (
                      <tr key={c.id} className="hover:bg-[#0c2416]/20 transition">
                        <td className="py-4 px-6 font-bold text-[#ffd700] whitespace-nowrap">{formattedNum}</td>
                        <td className="py-4 px-6 font-semibold text-white whitespace-nowrap">{c.customer_name}</td>
                        <td className="py-4 px-6 text-gray-400 whitespace-nowrap">
                          <div>{c.mobile}</div>
                          <div className="text-[10px] text-gray-500">{c.email}</div>
                        </td>
                        <td className="py-4 px-6 text-gray-400 whitespace-nowrap">
                          <div className="font-mono text-[10px] text-gray-300">{c.payment_id}</div>
                          <div className="text-[10px] text-gray-500">₹{c.payment_amount} • {c.payment_status}</div>
                        </td>
                        <td className="py-4 px-6 whitespace-nowrap">
                          {c.coupon_status === 'VALID' && (
                            <span className="bg-emerald-950/40 border border-emerald-900 text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Valid</span>
                          )}
                          {c.coupon_status === 'REDEEMED' && (
                            <span className="bg-amber-950/40 border border-amber-900 text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Checked-In</span>
                          )}
                          {c.coupon_status === 'CANCELLED' && (
                            <span className="bg-red-950/40 border border-red-900 text-red-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Cancelled</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-right whitespace-nowrap space-x-2">
                          {c.coupon_image_url && (
                            <a
                              href={c.coupon_image_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex p-2 bg-[#0d2417] text-gray-400 hover:text-white rounded border border-[#163c23] hover:border-[#d4af37]/40 transition"
                              title="View Pass File"
                            >
                              <Eye className="h-3 w-3" />
                            </a>
                          )}

                          {c.coupon_status === 'VALID' ? (
                            <>
                              <button
                                onClick={() => handleAction(c.id, 'check-in')}
                                disabled={actionLoadingId !== null}
                                className="bg-[#10b981] hover:bg-[#059669] text-[#07170e] font-extrabold px-3 py-1.5 rounded transition text-[10px]"
                              >
                                Check-In
                              </button>
                              <button
                                onClick={() => handleAction(c.id, 'cancel')}
                                disabled={actionLoadingId !== null}
                                className="bg-red-950 hover:bg-red-900/60 border border-red-900/40 text-red-400 font-bold px-3 py-1.5 rounded transition text-[10px]"
                              >
                                Cancel Pass
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-gray-600 italic">No actions</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="text-right text-[10px] text-gray-500 uppercase tracking-widest pt-2">
            Showing {filteredCoupons.length} of {coupons.length} registrations
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#12301c] bg-[#030d08] py-4 text-center text-xs text-gray-600">
        &copy; {new Date().getFullYear()} Sakleshpur Fest Gate Management System.
      </footer>
    </div>
  );
}
