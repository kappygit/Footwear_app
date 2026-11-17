import React, { useEffect, useState } from 'react';
import {
  ReceiptText,
  FileText,
  MessageSquare,
  Plus,
  X,
  Printer,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { TaxInvoiceModal } from '../../components/common/TaxInvoiceModal';

export const SalesPage: React.FC = () => {
  const { showToast } = useToast();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [setTypes, setSetTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Print Invoice Modal State
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<any | null>(null);

  // New Invoice Modal
  const [isNewInvoiceOpen, setIsNewInvoiceOpen] = useState(false);
  const [selectedDistributor, setSelectedDistributor] = useState('');
  const [taxType, setTaxType] = useState('Intra-State (CGST + SGST)');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [billedPairs, setBilledPairs] = useState('30');
  const [ratePerPair, setRatePerPair] = useState('650');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  // New Quotation Modal
  const [isNewQuotationOpen, setIsNewQuotationOpen] = useState(false);
  const [qtnDistributor, setQtnDistributor] = useState('');
  const [qtnVariant, setQtnVariant] = useState('');
  const [qtnSetsCount, setQtnSetsCount] = useState('10');
  const [qtnSetType, setQtnSetType] = useState('Set of 4');
  const [qtnRate, setQtnRate] = useState('650');
  const [qtnDiscount, setQtnDiscount] = useState('0');
  const [qtnTaxType, setQtnTaxType] = useState('Intra-State (CGST + SGST)');

  const fetchSales = async () => {
    setLoading(true);
    try {
      const [invRes, qtnRes, distRes, varRes, setRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Sales Invoice?fields=["name","distributor","distributor_name","invoice_date","due_date","credit_days","tax_type","is_gst_invoice","cgst_amount","sgst_amount","igst_amount","net_total","total_pairs","grand_total","paid_amount","outstanding_amount","status","reminder_status","whatsapp_message_preview","quotation_reference"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor Quotation?fields=["name","distributor","distributor_name","quotation_date","valid_till","total_pairs","net_total","grand_total","status","whatsapp_message_preview"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Distributor?fields=["name","distributor_name","city","state","credit_days","gst_number"]&limit_page_length=50'
        ),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","selling_price","product_design"]&limit_page_length=100'
        ),
        apiClient.get(
          '/api/resource/Set Type?fields=["name","pairs_per_set"]&limit_page_length=10'
        ),
      ]);

      if (invRes.status === 'fulfilled') setInvoices(invRes.value.data.data || []);
      if (qtnRes.status === 'fulfilled') setQuotations(qtnRes.value.data.data || []);
      if (distRes.status === 'fulfilled' && distRes.value.data.data?.length > 0) {
        setDistributors(distRes.value.data.data);
        setSelectedDistributor((prev) => prev || distRes.value.data.data[0].name);
        setQtnDistributor((prev) => prev || distRes.value.data.data[0].name);
      }
      if (varRes.status === 'fulfilled' && varRes.value.data.data?.length > 0) {
        setVariants(varRes.value.data.data);
        setSelectedVariant((prev) => prev || varRes.value.data.data[0].name);
        setQtnVariant((prev) => prev || varRes.value.data.data[0].name);
        setRatePerPair(String(varRes.value.data.data[0].selling_price || 650));
        setQtnRate(String(varRes.value.data.data[0].selling_price || 650));
      }
      if (setRes.status === 'fulfilled') setSetTypes(setRes.value.data.data || []);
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

  const handleQtnVariantChange = (varName: string) => {
    setQtnVariant(varName);
    const found = variants.find((v) => v.name === varName);
    if (found && found.selling_price) {
      setQtnRate(String(found.selling_price));
    }
  };

  // Live billing calculations for Invoice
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

  // Live calculations for Quotation
  const setsNum = parseInt(qtnSetsCount, 10) || 0;
  const pairsPerSet = qtnSetType === 'Set of 6' ? 6 : 4;
  const qtnTotalPairs = setsNum * pairsPerSet;
  const qtnRateNum = parseFloat(qtnRate) || 0;
  const qtnGross = qtnTotalPairs * qtnRateNum;
  const qtnDiscPct = parseFloat(qtnDiscount) || 0;
  const qtnDiscAmount = qtnGross * (qtnDiscPct / 100);
  const qtnNet = qtnGross - qtnDiscAmount;
  const qtnIsGst = qtnTaxType !== 'Non-GST / Exempt';
  const qtnGstRate = qtnIsGst ? 0.18 : 0.0;
  const qtnGstAmount = qtnNet * qtnGstRate;
  const qtnGrandTotal = qtnNet + qtnGstAmount;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pairsNum <= 0) {
      showToast('Billed pairs must be greater than zero', 'warning');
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

      showToast(`Sales Invoice submitted! Grand Total: Rs ${grandTotal.toFixed(2)}`, 'success', 'Invoice Generated');
      setIsNewInvoiceOpen(false);
      fetchSales();
    } catch (err: any) {
      console.error('Invoice creation error:', err);
      showToast(err.userMessage || 'Failed to create sales invoice. Ensure you have sales permissions.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qtnTotalPairs <= 0) {
      showToast('Quoted pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date();
      const qtnDateStr = todayDate.toISOString().split('T')[0];
      const validTill = new Date(todayDate);
      validTill.setDate(validTill.getDate() + 30);
      const validTillStr = validTill.toISOString().split('T')[0];

      const variantObj = variants.find((v) => v.name === qtnVariant);

      await apiClient.post('/api/resource/Distributor Quotation', {
        distributor: qtnDistributor,
        quotation_date: qtnDateStr,
        valid_till: validTillStr,
        is_gst_invoice: qtnIsGst ? 1 : 0,
        tax_type: qtnTaxType,
        gst_rate_percent: qtnIsGst ? 18.0 : 0.0,
        discount_percent: qtnDiscPct,
        net_total: qtnNet,
        discount_amount: qtnDiscAmount,
        total_pairs: qtnTotalPairs,
        cgst_amount: qtnTaxType === 'Intra-State (CGST + SGST)' ? qtnGstAmount / 2 : 0,
        sgst_amount: qtnTaxType === 'Intra-State (CGST + SGST)' ? qtnGstAmount / 2 : 0,
        igst_amount: qtnTaxType === 'Inter-State (IGST)' ? qtnGstAmount : 0,
        grand_total: qtnGrandTotal,
        docstatus: 1, // Submit quotation
        items: [
          {
            product_design: variantObj?.product_design || 'DES-001',
            product_variant: qtnVariant,
            set_type: qtnSetType,
            sets_count: setsNum,
            pairs_per_set: pairsPerSet,
            total_pairs: qtnTotalPairs,
            selling_rate: qtnRateNum,
            amount: qtnGross,
          },
        ],
      });

      showToast(`Quotation created! Grand Total: Rs ${qtnGrandTotal.toFixed(2)}`, 'success', 'Quotation Saved');
      setIsNewQuotationOpen(false);
      fetchSales();
    } catch (err: any) {
      console.error('Quotation creation error:', err);
      showToast(err.userMessage || 'Failed to create quotation. Please check inputs.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 1-Click Convert Quotation to Invoice
  const handleConvertQuotation = async (qtn: any) => {
    if (!window.confirm(`Convert Quotation ${qtn.name} into an official Tax Invoice?`)) return;

    try {
      setLoading(true);
      // Fetch full quotation doc
      const qRes = await apiClient.get(`/api/resource/Distributor Quotation/${qtn.name}`);
      const fullQ = qRes.data.data;

      const todayDate = new Date();
      const invoiceDateStr = todayDate.toISOString().split('T')[0];
      const distObj = distributors.find((d) => d.name === fullQ.distributor);
      const creditDays = distObj?.credit_days || 60;
      const dueDate = new Date(todayDate);
      dueDate.setDate(dueDate.getDate() + creditDays);
      const dueDateStr = dueDate.toISOString().split('T')[0];

      const invItems = (fullQ.items || []).map((it: any) => ({
        product_variant: it.product_variant,
        item_code: it.product_variant,
        billed_pairs: it.total_pairs,
        selling_rate: it.selling_rate,
        amount: it.amount,
      }));

      await apiClient.post('/api/resource/Sales Invoice', {
        distributor: fullQ.distributor,
        quotation_reference: fullQ.name,
        invoice_date: invoiceDateStr,
        posting_time: '12:00:00',
        due_date: dueDateStr,
        credit_days: creditDays,
        is_gst_invoice: fullQ.is_gst_invoice,
        tax_type: fullQ.tax_type,
        gst_rate_percent: fullQ.gst_rate_percent,
        discount_percent: fullQ.discount_percent,
        net_total: fullQ.net_total,
        discount_amount: fullQ.discount_amount,
        total_pairs: fullQ.total_pairs,
        cgst_amount: fullQ.cgst_amount,
        sgst_amount: fullQ.sgst_amount,
        igst_amount: fullQ.igst_amount,
        grand_total: fullQ.grand_total,
        outstanding_amount: fullQ.grand_total,
        docstatus: 1,
        items: invItems,
      });

      // Update Quotation status to Converted
      await apiClient.put(`/api/resource/Distributor Quotation/${fullQ.name}`, {
        status: 'Converted',
      });

      showToast(`Quotation ${fullQ.name} converted to official Tax Invoice!`, 'success', 'Invoice Converted');
      fetchSales();
    } catch (err: any) {
      console.error('Conversion error:', err);
      showToast(err.userMessage || 'Failed to convert quotation.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenPrintInvoice = async (inv: any) => {
    try {
      // Fetch full invoice with child items
      const res = await apiClient.get(`/api/resource/Sales Invoice/${inv.name}`);
      const fullDoc = res.data.data;
      const dist = distributors.find((d) => d.name === fullDoc.distributor);
      setSelectedInvoiceForPrint({
        ...fullDoc,
        distributor_city: dist?.city,
        distributor_gstin: dist?.gst_number,
      });
    } catch (err) {
      console.error('Failed to load full invoice for printing:', err);
      setSelectedInvoiceForPrint(inv);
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
            GST-compliant wholesale invoicing, 60-day credit tracking, printable tax invoices & quotation conversions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewQuotationOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>New Quotation</span>
          </button>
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
            CGST + SGST (Intra-State) / IGST (Inter-State) | 1-Click Print & PDF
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
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">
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
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                          inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-medium text-[11px] ${
                          inv.reminder_status === 'Overdue'
                            ? 'bg-rose-100 text-rose-800 font-bold'
                            : inv.reminder_status === 'Upcoming Due (55 Days)'
                            ? 'bg-amber-100 text-amber-800 font-semibold'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {inv.reminder_status || 'Normal'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleOpenPrintInvoice(inv)}
                          className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 font-semibold text-[11px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-md transition cursor-pointer"
                          title="Print / PDF Invoice"
                        >
                          <Printer className="w-3 h-3 text-slate-700" />
                          <span>Print</span>
                        </button>

                        {inv.whatsapp_message_preview && (
                          <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                              inv.whatsapp_message_preview
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2 py-1 rounded-md transition"
                            title="Share on WhatsApp"
                          >
                            <MessageSquare className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Distributor Quotations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Distributor Quotations & Estimates ({quotations.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            1-Click conversion into Tax Invoice with auto terms
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Quotation ID</th>
                <th className="py-3 px-4 font-bold">Distributor</th>
                <th className="py-3 px-4 font-bold">Quote Date</th>
                <th className="py-3 px-4 font-bold">Valid Till</th>
                <th className="py-3 px-4 font-bold text-right">Quoted Pairs</th>
                <th className="py-3 px-4 font-bold text-right">Net Total</th>
                <th className="py-3 px-4 font-bold text-right">Grand Total (GST Incl.)</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
                <th className="py-3 px-4 font-bold text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Loading quotations...
                  </td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No quotations recorded yet. Click &quot;New Quotation&quot; to create one!
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr key={q.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                      {q.name}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {q.distributor_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {q.quotation_date}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {q.valid_till}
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
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                          q.status === 'Converted'
                            ? 'bg-purple-50 text-purple-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {q.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {q.status !== 'Converted' ? (
                          <button
                            onClick={() => handleConvertQuotation(q)}
                            className="inline-flex items-center gap-1 text-purple-700 hover:text-purple-800 font-semibold text-[11px] bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded-md transition cursor-pointer"
                            title="Convert to Sales Invoice"
                          >
                            <ArrowRight className="w-3 h-3" />
                            <span>Convert to Invoice</span>
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-medium text-[11px] flex items-center gap-1 justify-center">
                            <CheckCircle2 className="w-3 h-3" /> Invoiced
                          </span>
                        )}

                        {q.whatsapp_message_preview && (
                          <a
                            href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                              q.whatsapp_message_preview
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-semibold text-[11px] bg-emerald-50 px-2 py-1 rounded-md transition"
                            title="Share Quote on WhatsApp"
                          >
                            <MessageSquare className="w-3 h-3" />
                          </a>
                        )}
                      </div>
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
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              {/* Summary Card */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Net Taxable Total ({pairsNum} pairs):</span>
                  <span className="font-semibold text-slate-800">
                    Rs {netTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {isGst && (
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%):</span>
                    <span className="font-semibold text-slate-800">
                      Rs {gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 font-bold border-t border-slate-200 pt-1.5 text-sm">
                  <span>Grand Total:</span>
                  <span className="text-emerald-700">
                    Rs {grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewInvoiceOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Generating Invoice...' : 'Generate & Submit Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NEW DISTRIBUTOR QUOTATION */}
      {isNewQuotationOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Create Distributor Quotation</h3>
              </div>
              <button
                onClick={() => setIsNewQuotationOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuotation} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Distributor *
                  </label>
                  <select
                    value={qtnDistributor}
                    onChange={(e) => setQtnDistributor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white font-medium"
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
                    Tax / GST Preference
                  </label>
                  <select
                    value={qtnTaxType}
                    onChange={(e) => setQtnTaxType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white font-medium"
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
                  value={qtnVariant}
                  onChange={(e) => handleQtnVariantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white"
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
                    Set Type
                  </label>
                  <select
                    value={qtnSetType}
                    onChange={(e) => setQtnSetType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white font-medium"
                  >
                    {setTypes.length > 0 ? (
                      setTypes.map((st) => (
                        <option key={st.name} value={st.name}>
                          {st.name} ({st.pairs_per_set} pairs)
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="Set of 4">Set of 4 (4 pairs)</option>
                        <option value="Set of 6">Set of 6 (6 pairs)</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Sets Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={qtnSetsCount}
                    onChange={(e) => setQtnSetsCount(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                  <span className="text-[10px] text-blue-600 font-semibold block mt-0.5">
                    = {qtnTotalPairs} total pairs
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Rate / Pair (Rs)
                  </label>
                  <input
                    type="number"
                    value={qtnRate}
                    onChange={(e) => setQtnRate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={qtnDiscount}
                  onChange={(e) => setQtnDiscount(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                />
              </div>

              {/* Quotation Calculation Box */}
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-blue-900">
                  <span>Net Quoted Value ({qtnTotalPairs} pairs):</span>
                  <span className="font-semibold">
                    Rs {qtnNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {qtnIsGst && (
                  <div className="flex justify-between text-blue-900">
                    <span>GST (18%):</span>
                    <span className="font-semibold">
                      Rs {qtnGstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-blue-950 font-bold border-t border-blue-200 pt-1.5 text-sm">
                  <span>Quotation Grand Total:</span>
                  <span className="text-blue-800">
                    Rs {qtnGrandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewQuotationOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Creating Quote...' : 'Submit Quotation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PRINTABLE TAX INVOICE */}
      {selectedInvoiceForPrint && (
        <TaxInvoiceModal
          invoice={selectedInvoiceForPrint}
          onClose={() => setSelectedInvoiceForPrint(null)}
        />
      )}
    </div>
  );
};
