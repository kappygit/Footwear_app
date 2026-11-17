import React, { useEffect, useState } from 'react';
import { ReceiptText, FileText, MessageSquare } from 'lucide-react';
import { apiClient } from '../../api/client';

export const SalesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        const [invRes, qtnRes] = await Promise.all([
          apiClient.get('/api/resource/Sales Invoice?fields=["name","distributor","distributor_name","invoice_date","due_date","total_pairs","grand_total","paid_amount","outstanding_amount","status","reminder_status","whatsapp_message_preview"]&limit_page_length=50'),
          apiClient.get('/api/resource/Distributor Quotation?fields=["name","distributor","distributor_name","transaction_date","total_pairs","net_total","grand_total","status"]&limit_page_length=50'),
        ]);
        setInvoices(invRes.data.data || []);
        setQuotations(qtnRes.data.data || []);
      } catch (err) {
        console.error('Failed to load sales data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Sales & Tax Invoicing
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          GST-compliant wholesale invoicing, 60-day credit tracking, and 55-day smart reminder alerts
        </p>
      </div>

      {/* Sales Invoices Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-emerald-600" />
            Wholesale Tax Invoices ({invoices.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            CGST + SGST (Intra-State) / IGST (Inter-State)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Invoice ID</th>
                <th className="py-3 px-4 font-bold">Distributor</th>
                <th className="py-3 px-4 font-bold">Date</th>
                <th className="py-3 px-4 font-bold">Due Date</th>
                <th className="py-3 px-4 font-bold text-right">Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Grand Total</th>
                <th className="py-3 px-4 font-bold text-right">Outstanding</th>
                <th className="py-3 px-4 font-bold text-center">Payment Status</th>
                <th className="py-3 px-4 font-bold text-center">Smart Alert</th>
                <th className="py-3 px-4 font-bold text-center">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    No sales invoices recorded yet.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {inv.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {inv.distributor_name}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {inv.distributor}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {inv.invoice_date}
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-semibold">
                      {inv.due_date}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">
                      {inv.total_pairs} pairs
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      Rs {Number(inv.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {inv.outstanding_amount > 0 ? (
                        <span className="font-bold text-rose-600">
                          Rs {Number(inv.outstanding_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">Settled (₹0)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                        inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full font-medium text-[11px] ${
                        inv.reminder_status === 'Overdue'
                          ? 'bg-rose-100 text-rose-800 font-bold'
                          : inv.reminder_status === 'Upcoming Due (55 Days)'
                          ? 'bg-amber-100 text-amber-800 font-semibold'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {inv.reminder_status || 'Normal'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {inv.whatsapp_message_preview && (
                        <a
                          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(inv.whatsapp_message_preview)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2 py-1 rounded-md"
                        >
                          <MessageSquare className="w-3 h-3" /> WhatsApp
                        </a>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Distributor Quotations */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Distributor Quotations & Estimates
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            1-Click conversion to Sales Invoice
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Quotation ID</th>
                <th className="py-3 px-4 font-bold">Distributor</th>
                <th className="py-3 px-4 font-bold">Quote Date</th>
                <th className="py-3 px-4 font-bold text-right">Quoted Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Net Total</th>
                <th className="py-3 px-4 font-bold text-right">Grand Total (GST Incl.)</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading quotations...
                  </td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No quotations recorded yet.
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr key={q.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {q.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {q.distributor_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {q.transaction_date}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">
                      {q.total_pairs} pairs
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">
                      Rs {Number(q.net_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      Rs {Number(q.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                        q.status === 'Converted' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {q.status}
                      </span>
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
