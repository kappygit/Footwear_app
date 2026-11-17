import React, { useEffect, useState } from 'react';
import {
  ReceiptText,
  FileText,
  MessageSquare,
  Plus,
  X,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export const SalesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Invoice Modal
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState('');
  const [taxType, setTaxType] = useState('Intra-State (CGST + SGST)');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [billedPairs, setBilledPairs] = useState('30');
  const [ratePerPair, setRatePerPair] = useState('650');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const [invRes, qtnRes, distRes, varRes] = await Promise.all([
        apiClient.get('/api/resource/Sales Invoice?fields=["name","distributor","distributor_name","invoice_date","due_date","total_pairs","grand_total","paid_amount","outstanding_amount","status","reminder_status","whatsapp_message_preview"]&limit_page_length=50&order_by=creation desc'),
        apiClient.get('/api/resource/Distributor Quotation?fields=["name","distributor","distributor_name","transaction_date","total_pairs","net_total","grand_total","status"]&limit_page_length=50&order_by=creation desc'),
        apiClient.get('/api/resource/Distributor?fields=["name","distributor_name","city","credit_days"]&limit_page_length=50'),
        apiClient.get('/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","selling_price"]&limit_page_length=100'),
      ]);
      setInvoices(invRes.data.data || []);
      setQuotations(qtnRes.data.data || []);
      setDistributors(distRes.data.data || []);
      setVariants(varRes.data.data || []);

      if (distRes.data.data?.length > 0) {
        setSelectedDistributor(distRes.data.data[0].name);
      }
      if (varRes.data.data?.length > 0) {
        setSelectedVariant(varRes.data.data[0].name);
        setRatePerPair(String(varRes.data.data[0].selling_price || 650));
      }
    } catch (err) {
      console.error('Failed to load sales data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const handleVariantChange = (varName: string) => {
    setSelectedVariant(varName);
    const found = variants.find((v) => v.name === varName);
    if (found && found.selling_price) {
      setRatePerPair(String(found.selling_price));
    }
  };

  // Live billing calculations
  const pairsNum = parseInt(billedPairs, 10) || 0;
  const rateNum = parseFloat(ratePerPair) || 0;
  const grossTotal = pairsNum * rateNum;
  const discPct = parseFloat(discountPercent) || 0;
  const discAmount = grossTotal * (discPct / 100);
  const netTotal = grossTotal - discAmount;
  const isGst = taxType !== 'Non-GST / Exempt';
  const gstRate = isGst ? 0.18 : 0.0;
  const gstAmount = netTotal * gstRate;
  const grandTotal = netTotal + gstAmount;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pairsNum <= 0) {
      alert('Billed pairs must be greater than zero');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date();
      const invoiceDateStr = todayDate.toISOString().split('T')[0];
      const distObj = distributors.find((d) => d.name === selectedDistributor);
      const creditDays = distObj?.credit_days || 60;

      const dueDate = new Date(todayDate);
      dueDate.setDate(dueDate.getDate() + creditDays);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      const variantObj = variants.find((v) => v.name === selectedVariant);

      await apiClient.post('/api/resource/Sales Invoice', {
        distributor: selectedDistributor,
        invoice_date: invoiceDateStr,
        posting_time: '12:00:00',
        due_date: dueDateStr,
        credit_days: creditDays,
        is_gst_invoice: isGst ? 1 : 0,
        tax_type: taxType,
        gst_rate_percent: isGst ? 18.0 : 0.0,
        discount_percent: discPct,
        net_total: netTotal,
        discount_amount: discAmount,
        total_pairs: pairsNum,
        cgst_amount: taxType === 'Intra-State (CGST + SGST)' ? gstAmount / 2 : 0,
        sgst_amount: taxType === 'Intra-State (CGST + SGST)' ? gstAmount / 2 : 0,
        igst_amount: taxType === 'Inter-State (IGST)' ? gstAmount : 0,
        grand_total: grandTotal,
        outstanding_amount: grandTotal,
        docstatus: 1, // Submit invoice
        items: [
          {
            product_variant: selectedVariant,
            item_code: variantObj?.item_code || selectedVariant,
            barcode: variantObj?.barcode || '',
            billed_pairs: pairsNum,
            selling_rate: rateNum,
            amount: grossTotal,
          },
        ],
      });

      alert(`Sales Invoice created and submitted successfully! Grand Total: Rs ${grandTotal.toFixed(2)}`);
      setIsNewInvoiceOpen(false);
      fetchSales();
    } catch (err: any) {
      console.error('Invoice creation error:', err);
      alert('Failed to create sales invoice. Ensure you are signed in with sales permissions.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Sales & Tax Invoicing
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            GST-compliant wholesale invoicing, 60-day credit tracking, and 55-day smart reminder alerts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewInvoiceOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Sales Invoice</span>
          </button>
          <button
            onClick={fetchSales}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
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
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-center">Alert</th>
                <th className="py-3 px-4 font-bold text-center">Actions</th>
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
                    No sales invoices recorded yet. Click &quot;New Sales Invoice&quot; to create one!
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

      {/* MODAL: NEW SALES INVOICE */}
      {isNewInvoiceOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <ReceiptText className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Generate Wholesale Sales Invoice</h3>
              </div>
              <button
                onClick={() => setIsNewInvoiceOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Distributor *
                  </label>
                  <select
                    value={selectedDistributor}
                    onChange={(e) => setSelectedDistributor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium"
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
                    Tax / GST Type
                  </label>
                  <select
                    value={taxType}
                    onChange={(e) => setTaxType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium"
                  >
                    <option value="Intra-State (CGST + SGST)">Intra-State (9% CGST + 9% SGST)</option>
                    <option value="Inter-State (IGST)">Inter-State (18% IGST)</option>
                    <option value="Non-GST / Exempt">Non-GST / Exempt</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Product Variant (SKU)
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => handleVariantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name} (Wholesale: Rs {v.selling_price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Billed Pairs *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={billedPairs}
                    onChange={(e) => setBilledPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Rate / Pair (Rs)
                  </label>
                  <input
                    type="number"
                    required
                    value={ratePerPair}
                    onChange={(e) => setRatePerPair(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
                  />
                </div>
              </div>

              {/* Live Billing Breakdown Summary */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Amount:</span>
                  <span className="font-semibold text-slate-900">Rs {grossTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                {discAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Discount ({discPct}%):</span>
                    <span className="font-semibold text-rose-600">-Rs {discAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Net:</span>
                  <span className="font-semibold text-slate-900">Rs {netTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST ({taxType}):</span>
                  <span className="font-semibold text-slate-900">Rs {gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                  <span>Grand Total (INR):</span>
                  <span className="text-emerald-700">Rs {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Generating Invoice...' : 'Generate & Submit Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
