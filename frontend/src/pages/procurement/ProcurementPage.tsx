import React, { useEffect, useState } from 'react';
import { Truck, CheckCircle2, PackageCheck } from 'lucide-react';
import { apiClient } from '../../api/client';

export const ProcurementPage: React.FC = () => {
  const [grns, setGrns] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProcurement = async () => {
      setLoading(true);
      try {
        const [grnRes, poRes] = await Promise.all([
          apiClient.get('/api/resource/Goods Receipt Note?fields=["name","vendor","purchase_order","godown","posting_date","total_received_pairs","total_accepted_pairs","total_amount","docstatus"]&limit_page_length=50'),
          apiClient.get('/api/resource/Purchase Order?fields=["name","vendor","transaction_date","expected_delivery_date","total_ordered_pairs","grand_total","status","docstatus"]&limit_page_length=50'),
        ]);
        setGrns(grnRes.data.data || []);
        setPos(poRes.data.data || []);
      } catch (err) {
        console.error('Failed to load procurement data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProcurement();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Procurement & Goods Receipt (GRN) Inward
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Vendor purchasing, barcode-enabled goods receipt, and quality inspection workflows
        </p>
      </div>

      {/* GRN Inward Receipts */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-emerald-600" />
            Goods Receipt Notes (Inward Receipts)
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Auto-inwards pairs to Godown Stock on confirmation
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">GRN ID</th>
                <th className="py-3 px-4 font-bold">Vendor</th>
                <th className="py-3 px-4 font-bold">Target Godown</th>
                <th className="py-3 px-4 font-bold">Receipt Date</th>
                <th className="py-3 px-4 font-bold text-right">Received Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Accepted Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Total Amount</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading GRN entries...
                  </td>
                </tr>
              ) : grns.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No goods receipts recorded yet.
                  </td>
                </tr>
              ) : (
                grns.map((g) => (
                  <tr key={g.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {g.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {g.vendor}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {g.godown}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {g.posting_date}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">
                      {g.total_received_pairs} pairs
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      {g.total_accepted_pairs} pairs
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      Rs {Number(g.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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

      {/* Purchase Orders */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-600" />
            Purchase Orders (Vendor Procurement)
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Pending vs Completed vendor fulfillment
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">PO ID</th>
                <th className="py-3 px-4 font-bold">Vendor</th>
                <th className="py-3 px-4 font-bold">Order Date</th>
                <th className="py-3 px-4 font-bold">Expected Delivery</th>
                <th className="py-3 px-4 font-bold text-right">Ordered Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Grand Total</th>
                <th className="py-3 px-4 font-bold text-center">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading Purchase Orders...
                  </td>
                </tr>
              ) : pos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No purchase orders recorded yet.
                  </td>
                </tr>
              ) : (
                pos.map((p) => (
                  <tr key={p.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {p.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {p.vendor}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.transaction_date}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {p.expected_delivery_date || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-700">
                      {p.total_ordered_pairs} pairs
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      Rs {Number(p.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[11px] ${
                        p.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {p.status || 'Draft'}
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
