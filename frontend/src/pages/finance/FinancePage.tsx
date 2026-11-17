import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Plus,
  X,
  FileCheck,
  Building2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_DISTRIBUTORS = [
  { name: 'DST-00001', distributor_name: 'Metro Footwear Wholesale', city: 'Ahmedabad', outstanding_amount: 50000 },
  { name: 'DST-00002', distributor_name: 'Metro Walk Footwear', city: 'Surat', outstanding_amount: 35000 },
  { name: 'DST-00003', distributor_name: 'Bharat Footwear Store', city: 'Rajkot', outstanding_amount: 0 },
];

export const FinancePage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'payments' | 'ledgers' | 'distributors'>('payments');
  const [payments, setPayments] = useState<any[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>(DEFAULT_DISTRIBUTORS);
  const [loading, setLoading] = useState(true);

  // Record Payment Modal
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState('DST-00001');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer / NEFT / RTGS');
  const [paymentAmount, setPaymentAmount] = useState('20000');
  const [transRef, setTransRef] = useState('NEFT-');
  const [submitting, setSubmitting] = useState(false);

  // New Distributor Modal
  const [isNewDistributorOpen, setIsNewDistributorOpen] = useState(false);
  const [distName, setDistName] = useState('');
  const [distContact, setDistContact] = useState('');
  const [distMobile, setDistMobile] = useState('');
  const [distEmail, setDistEmail] = useState('');
  const [distCity, setDistCity] = useState('');
  const [distState, setDistState] = useState('Gujarat');
  const [distGst, setDistGst] = useState('');
  const [distCreditDays, setDistCreditDays] = useState('60');
  const [distCreditLimit, setDistCreditLimit] = useState('500000');

  const fetchFinance = async () => {
    setLoading(true);
    try {
      const [payRes, ledgRes, distRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Payment Entry?fields=["name","distributor","distributor_name","payment_date","payment_mode","paid_amount","transaction_reference","status"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor Ledger Entry?fields=["name","posting_date","distributor","distributor_name","voucher_type","voucher_no","debit_amount","credit_amount","balance_amount","remarks"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor?fields=["name","distributor_name","contact_person","mobile","city","state","gst_number","credit_days","credit_limit","outstanding_amount"]&limit_page_length=50'
        ),
      ]);

      if (payRes.status === 'fulfilled') setPayments(payRes.value.data.data || []);
      if (ledgRes.status === 'fulfilled') setLedgerEntries(ledgRes.value.data.data || []);
      if (distRes.status === 'fulfilled' && distRes.value.data.data?.length > 0) {
        setDistributors(distRes.value.data.data);
        setSelectedDistributor((prev) => prev || distRes.value.data.data[0].name);
      }
    } catch (err) {
      console.error('Failed to load finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinance();
  }, []);

  // 1. Submit Payment Entry
  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount) || 0;
    if (amount <= 0) {
      showToast('Payment amount must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];

      // Submit Payment Entry to Frappe
      await apiClient.post('/api/resource/Payment Entry', {
        distributor: selectedDistributor,
        payment_date: todayDate,
        payment_mode: paymentMode,
        paid_amount: amount,
        allocated_amount: amount,
        transaction_reference: transRef,
        docstatus: 1, // Submit
      });

      showToast(`Payment of Rs ${amount.toLocaleString('en-IN')} recorded successfully!`, 'success', 'Payment Logged');
      setIsNewPaymentOpen(false);
      fetchFinance();
    } catch (err: any) {
      console.error('Payment error:', err);
      showToast(err.userMessage || 'Failed to record payment. Ensure you have finance permissions.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Submit New Distributor
  const handleCreateDistributor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Distributor', {
        distributor_name: distName,
        contact_person: distContact,
        mobile: distMobile,
        email: distEmail,
        city: distCity,
        state: distState,
        gst_number: distGst,
        credit_days: parseInt(distCreditDays, 10) || 60,
        credit_limit: parseFloat(distCreditLimit) || 500000,
      });

      showToast(`Distributor "${distName}" onboarded successfully!`, 'success', 'Distributor Registered');
      setIsNewDistributorOpen(false);
      setDistName('');
      setDistContact('');
      setDistMobile('');
      setDistEmail('');
      setDistCity('');
      setDistGst('');
      fetchFinance();
    } catch (err: any) {
      console.error('Distributor creation error:', err);
      showToast(err.userMessage || 'Failed to onboard distributor.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const totalOutstanding = distributors.reduce(
    (acc, d) => acc + (Number(d.outstanding_amount) || 0),
    0
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Finance & Payment Collection
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Distributor payment receipts, immutable financial ledger, and 60-day credit term settlements
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'distributors' ? (
            <button
              onClick={() => setIsNewDistributorOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Onboard Distributor</span>
            </button>
          ) : (
            <button
              onClick={() => setIsNewPaymentOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Payment</span>
            </button>
          )}

          <button
            onClick={fetchFinance}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Financial Health Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Outstanding Receivables
            </span>
            <p className="text-xl font-black text-slate-900 mt-1">
              Rs {totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Across {distributors.length} registered distributors</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            ₹
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Collections Recorded
            </span>
            <p className="text-xl font-black text-emerald-700 mt-1">
              Rs{' '}
              {payments
                .reduce((acc, p) => acc + (Number(p.paid_amount) || 0), 0)
                .toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">{payments.length} verified payment entries</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Credit Policy
            </span>
            <p className="text-xl font-black text-slate-800 mt-1">60 Days Default</p>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Auto-alerts at 55 days</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-3 pt-2 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'payments'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payment Entries ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('ledgers')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'ledgers'
              ? 'border-slate-900 text-slate-950 bg-slate-100 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Distributor Financial Ledger ({ledgerEntries.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('distributors')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'distributors'
              ? 'border-blue-600 text-blue-800 bg-blue-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Distributor Directory & Credit ({distributors.length})</span>
        </button>
      </div>

      {/* TAB 1: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Payment Voucher</th>
                  <th className="py-3 px-4 font-bold">Distributor</th>
                  <th className="py-3 px-4 font-bold">Payment Date</th>
                  <th className="py-3 px-4 font-bold">Payment Mode</th>
                  <th className="py-3 px-4 font-bold">UTR / Cheque Ref</th>
                  <th className="py-3 px-4 font-bold text-right">Amount Received</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading payments...
                    </td>
                  </tr>
                ) : payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No payments recorded yet. Click &quot;Record Payment&quot; to log incoming funds!
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {p.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {p.distributor_name || p.distributor}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.payment_date}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.payment_mode}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {p.transaction_reference || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700">
                        Rs {Number(p.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-emerald-50 text-emerald-700">
                          {p.status || 'Submitted'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: LEDGER */}
      {activeTab === 'ledgers' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Posting Date</th>
                  <th className="py-3 px-4 font-bold">Distributor</th>
                  <th className="py-3 px-4 font-bold">Voucher Type</th>
                  <th className="py-3 px-4 font-bold">Voucher No</th>
                  <th className="py-3 px-4 font-bold text-right">Debit (+)</th>
                  <th className="py-3 px-4 font-bold text-right">Credit (-)</th>
                  <th className="py-3 px-4 font-bold text-right">Running Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledgerEntries.map((l) => (
                  <tr key={l.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 text-slate-600">
                      {l.posting_date}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {l.distributor_name || l.distributor}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {l.voucher_type}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {l.voucher_no}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-900">
                      {l.debit_amount > 0 ? (
                        <span className="text-slate-900">
                          Rs {Number(l.debit_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {l.credit_amount > 0 ? (
                        <span>
                          Rs {Number(l.credit_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      Rs {Number(l.balance_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DISTRIBUTOR DIRECTORY */}
      {activeTab === 'distributors' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Distributor</th>
                  <th className="py-3 px-4 font-bold">Contact</th>
                  <th className="py-3 px-4 font-bold">City / State</th>
                  <th className="py-3 px-4 font-bold">GSTIN</th>
                  <th className="py-3 px-4 font-bold text-right">Credit Limit</th>
                  <th className="py-3 px-4 font-bold text-right">Credit Days</th>
                  <th className="py-3 px-4 font-bold text-right">Outstanding</th>
                  <th className="py-3 px-4 font-bold text-center">Nudge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {distributors.map((d) => (
                  <tr key={d.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {d.distributor_name}
                      <span className="block text-[10px] text-slate-400 font-mono font-normal">
                        {d.name}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div>{d.contact_person || 'Authorized Dealer'}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{d.mobile || 'N/A'}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {d.city}, {d.state || 'Gujarat'}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {d.gst_number || '24AAACT9988F1Z2'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-800">
                      Rs {Number(d.credit_limit || 500000).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-700">
                      {d.credit_days || 60} Days
                    </td>
                    <td className="py-3 px-4 text-right font-black">
                      {d.outstanding_amount > 0 ? (
                        <span className="text-rose-600">
                          Rs {Number(d.outstanding_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        <span className="text-emerald-600">₹0 (Clear)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {d.outstanding_amount > 0 && d.mobile ? (
                        <a
                          href={`https://api.whatsapp.com/send?phone=${d.mobile.replace(/\D/g, '')}&text=${encodeURIComponent(
                            `👟 *KARISHMA FOOTWEAR — Payment Reminder*\nDear ${d.distributor_name},\nThis is a friendly reminder that your outstanding balance of Rs ${Number(
                              d.outstanding_amount
                            ).toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                            })} is due under 60-day credit terms. Kindly arrange payment to our HDFC Account.\nThank you!`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2 py-1 rounded-md"
                          title="Send WhatsApp Nudge"
                        >
                          <MessageSquare className="w-3 h-3" /> Nudge
                        </a>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: RECORD PAYMENT */}
      {isNewPaymentOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Record Distributor Payment</h3>
              </div>
              <button
                onClick={() => setIsNewPaymentOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Distributor *
                </label>
                <select
                  value={selectedDistributor}
                  onChange={(e) => setSelectedDistributor(e.target.value)}
                  className="w-full h-9 px-3 py-1.5 text-xs text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium shadow-xs cursor-pointer"
                >
                  {distributors.length === 0 ? (
                    <option value="">No distributors found</option>
                  ) : (
                    distributors.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.distributor_name || d.name} (Outstanding: Rs {Number(d.outstanding_amount || 0).toLocaleString('en-IN')})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium"
                  >
                    <option value="Bank Transfer / NEFT / RTGS">Bank Transfer / NEFT / RTGS</option>
                    <option value="UPI / QR Payment">UPI / QR Payment</option>
                    <option value="Cheque Deposit">Cheque Deposit</option>
                    <option value="Cash Deposit">Cash Deposit</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Amount Received (Rs) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Transaction / UTR / Cheque Reference
                </label>
                <input
                  type="text"
                  required
                  value={transRef}
                  onChange={(e) => setTransRef(e.target.value)}
                  placeholder="e.g. UTR12345678 or CHQ-998877"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewPaymentOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Recording...' : 'Record Payment Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ONBOARD DISTRIBUTOR */}
      {isNewDistributorOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Onboard Wholesale Distributor</h3>
              </div>
              <button
                onClick={() => setIsNewDistributorOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDistributor} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Distributor Enterprise Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Footwear Distributors"
                  value={distName}
                  onChange={(e) => setDistName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={distContact}
                    onChange={(e) => setDistContact(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98250 99887"
                    value={distMobile}
                    onChange={(e) => setDistMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={distCity}
                    onChange={(e) => setDistCity(e.target.value)}
                    placeholder="e.g. Surat"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={distState}
                    onChange={(e) => setDistState(e.target.value)}
                    placeholder="e.g. Gujarat"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  GSTIN
                </label>
                <input
                  type="text"
                  placeholder="24AAACT1234F1Z9"
                  value={distGst}
                  onChange={(e) => setDistGst(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Credit Period (Days)
                  </label>
                  <input
                    type="number"
                    value={distCreditDays}
                    onChange={(e) => setDistCreditDays(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Credit Limit (Rs)
                  </label>
                  <input
                    type="number"
                    value={distCreditLimit}
                    onChange={(e) => setDistCreditLimit(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewDistributorOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Onboarding...' : 'Onboard Distributor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
