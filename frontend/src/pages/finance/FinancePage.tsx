import React, { useEffect, useState } from 'react';
import { CreditCard, ArrowDownRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../../api/client';

export const FinancePage: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [ledgerEntries, setLedgerEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinance = async () => {
      setLoading(true);
      try {
        const [payRes, ledgRes] = await Promise.all([
          apiClient.get('/api/resource/Payment Entry?fields=["name","distributor","distributor_name","payment_date","payment_mode","paid_amount","transaction_reference","status"]&limit_page_length=50'),
          apiClient.get('/api/resource/Distributor Ledger Entry?fields=["name","posting_date","distributor","distributor_name","voucher_type","voucher_no","debit","credit","balance"]&limit_page_length=50'),
        ]);
        setPayments(payRes.data.data || []);
        setLedgerEntries(ledgRes.data.data || []);
      } catch (err) {
        console.error('Failed to load finance data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFinance();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Finance & Payment Collection
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Distributor payment receipts, immutable financial ledger, and credit term settlements
        </p>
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
                    No payment entries recorded yet.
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
    </div>
  );
};
