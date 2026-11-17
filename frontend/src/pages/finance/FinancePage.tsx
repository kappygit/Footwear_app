import React, { useEffect, useState } from 'react';
import {
  CreditCard,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Plus,
  X,
  FileCheck,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export const FinancePage: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Record Payment Modal
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState('');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer / NEFT / RTGS');
  const [paymentAmount, setPaymentAmount] = useState('20000');
  const [transRef, setTransRef] = useState('NEFT-');
  const [submitting, setSubmitting] = useState(false);

  const fetchFinance = async () => {
    setLoading(true);
    try {
      const [payRes, ledgRes, distRes] = await Promise.all([
        apiClient.get('/api/resource/Payment Entry?fields=["name","distributor","distributor_name","payment_date","payment_mode","paid_amount","transaction_reference","status"]&limit_page_length=50&order_by=creation desc'),
        apiClient.get('/api/resource/Distributor Ledger Entry?fields=["name","posting_date","distributor","distributor_name","voucher_type","voucher_no","debit","credit","balance"]&limit_page_length=50&order_by=creation desc'),
        apiClient.get('/api/resource/Distributor?fields=["name","distributor_name","city"]&limit_page_length=50'),
      ]);
      setPayments(payRes.data.data || []);
      setLedgerEntries(ledgRes.data.data || []);
      setDistributors(distRes.data.data || []);

      if (distRes.data.data?.length > 0) {
        setSelectedDistributor(distRes.data.data[0].name);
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

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(paymentAmount) || 0;
    if (amount <= 0) {
      alert('Payment amount must be greater than zero');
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

      alert(`Payment of Rs ${amount.toLocaleString('en-IN')} recorded successfully!`);
      setIsNewPaymentOpen(false);
      fetchFinance();
    } catch (err: any) {
      console.error('Payment error:', err);
      alert('Failed to record payment. Ensure you are signed in with finance permissions.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Finance & Payment Collection
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Distributor payment receipts, immutable financial ledger, and credit term settlements
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewPaymentOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
          <button
            onClick={fetchFinance}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Payment Entries */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-purple-600" />
            Payment Receipts & Collections ({payments.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Multi-invoice allocation support (NEFT, UPI, Cheque, Cash)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Receipt ID</th>
                <th className="py-3 px-4 font-bold">Distributor</th>
                <th className="py-3 px-4 font-bold">Payment Date</th>
                <th className="py-3 px-4 font-bold">Mode</th>
                <th className="py-3 px-4 font-bold">Reference / UTR</th>
                <th className="py-3 px-4 font-bold text-right">Received Amount</th>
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
                    No payment entries recorded yet. Click &quot;Record Payment&quot; to log a collection.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {p.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {p.distributor_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.payment_date}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                        {p.payment_mode}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">
                      {p.transaction_reference || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-emerald-700 text-sm">
                      Rs {Number(p.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> Submitted
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Distributor Ledger Audit Trail */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">
            Distributor Financial Ledger Audit Trail ({ledgerEntries.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Immutable Double-Entry Ledger (Debit = Invoiced, Credit = Collected)
          </span>
        </div>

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
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading ledger...
                  </td>
                </tr>
              ) : ledgerEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No financial ledger entries posted yet.
                  </td>
                </tr>
              ) : (
                ledgerEntries.map((le) => (
                  <tr key={le.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 text-slate-600">
                      {le.posting_date}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {le.distributor_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {le.voucher_type}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {le.voucher_no}
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {le.debit > 0 ? (
                        <span className="text-rose-600 font-bold flex items-center justify-end gap-0.5">
                          <ArrowUpRight className="w-3 h-3" />
                          Rs {Number(le.debit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {le.credit > 0 ? (
                        <span className="text-emerald-600 font-bold flex items-center justify-end gap-0.5">
                          <ArrowDownRight className="w-3 h-3" />
                          Rs {Number(le.credit).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      Rs {Number(le.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: RECORD PAYMENT */}
      {isNewPaymentOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center">
                  <FileCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Record Payment Collection</h3>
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
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none bg-white font-medium"
                >
                  {distributors.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.distributor_name} ({d.city || 'Gujarat'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Payment Mode
                </label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none bg-white"
                >
                  <option value="Bank Transfer / NEFT / RTGS">Bank Transfer / NEFT / RTGS</option>
                  <option value="UPI">UPI Payment</option>
                  <option value="Cheque">Bank Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    UTR / Cheque No / Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UTR123456"
                    value={transRef}
                    onChange={(e) => setTransRef(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPaymentOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Recording...' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
