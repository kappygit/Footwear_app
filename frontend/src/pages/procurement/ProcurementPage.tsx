import React, { useEffect, useState } from 'react';
import {
  PackageCheck,
  Building,
  RotateCcw,
  Plus,
  X,
  FileCheck2,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_GODOWNS = [
  { name: 'Main Godown (Central)', godown_name: 'Main Godown (Central)' },
  { name: 'Godown 2 (North)', godown_name: 'Godown 2 (North)' },
  { name: 'Godown 3 (South)', godown_name: 'Godown 3 (South)' },
];

export const ProcurementPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'grn' | 'po' | 'vendors' | 'returns'>('grn');
  const [grns, setGrns] = useState<any[]>([]);
  const [pos, setPos] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [returns, setReturns] = useState<any[]>([]);
  const [godowns, setGodowns] = useState<any[]>(DEFAULT_GODOWNS);
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isNewGrnOpen, setIsNewGrnOpen] = useState(false);
  const [isNewPoOpen, setIsNewPoOpen] = useState(false);
  const [isNewVendorOpen, setIsNewVendorOpen] = useState(false);
  const [isNewReturnOpen, setIsNewReturnOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form states: New Vendor
  const [vendorName, setVendorName] = useState('');
  const [vendorContact, setVendorContact] = useState('');
  const [vendorMobile, setVendorMobile] = useState('');
  const [vendorEmail, setVendorEmail] = useState('');
  const [vendorCity, setVendorCity] = useState('');
  const [vendorGst, setVendorGst] = useState('');
  const [vendorCreditDays, setVendorCreditDays] = useState('30');

  // Form states: New PO
  const [poVendor, setPoVendor] = useState('');
  const [poGodown, setPoGodown] = useState('Main Godown (Central)');
  const [poDeliveryDate, setPoDeliveryDate] = useState('');
  const [poVariant, setPoVariant] = useState('');
  const [poOrderedPairs, setPoOrderedPairs] = useState('100');
  const [poRate, setPoRate] = useState('350');

  // Form states: New GRN
  const [grnVendor, setGrnVendor] = useState('');
  const [grnGodown, setGrnGodown] = useState('Main Godown (Central)');
  const [grnPoRef, setGrnPoRef] = useState('');
  const [grnVariant, setGrnVariant] = useState('');
  const [grnReceivedPairs, setGrnReceivedPairs] = useState('100');
  const [grnAcceptedPairs, setGrnAcceptedPairs] = useState('98');
  const [grnRejectedPairs, setGrnRejectedPairs] = useState('2');
  const [grnRate, setGrnRate] = useState('350');

  // Form states: New Vendor Return
  const [retVendor, setRetVendor] = useState('');
  const [retGodown, setRetGodown] = useState('Main Godown (Central)');
  const [retVariant, setRetVariant] = useState('');
  const [retPairs, setRetPairs] = useState('10');
  const [retRate, setRetRate] = useState('350');
  const [retReason, setRetReason] = useState('Defective / Quality Issue');
  const [retNotes, setRetNotes] = useState('');

  const fetchProcurementData = async () => {
    setLoading(true);
    try {
      const [grnRes, poRes, venRes, retRes, godRes, varRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Goods Receipt Note?fields=["name","vendor","vendor_name","purchase_order","godown","posting_date","total_received_pairs","total_accepted_pairs","total_rejected_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Purchase Order?fields=["name","vendor","vendor_name","transaction_date","expected_delivery_date","godown","total_ordered_pairs","grand_total","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get(
          '/api/resource/Vendor?fields=["name","vendor_name","contact_person","mobile","city","gst_number","credit_days"]&limit_page_length=50'
        ),
        apiClient.get(
          '/api/resource/Vendor Return?fields=["name","vendor","vendor_name","godown","return_date","return_reason","total_return_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
        apiClient.get('/api/resource/Godown?fields=["name","godown_name"]&limit_page_length=20'),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","purchase_price"]&limit_page_length=100'
        ),
      ]);

      if (grnRes.status === 'fulfilled') setGrns(grnRes.value.data.data || []);
      if (poRes.status === 'fulfilled') setPos(poRes.value.data.data || []);
      if (venRes.status === 'fulfilled' && venRes.value.data.data?.length > 0) {
        setVendors(venRes.value.data.data);
        setPoVendor((prev) => prev || venRes.value.data.data[0].name);
        setGrnVendor((prev) => prev || venRes.value.data.data[0].name);
        setRetVendor((prev) => prev || venRes.value.data.data[0].name);
      }
      if (retRes.status === 'fulfilled') setReturns(retRes.value.data.data || []);
      if (godRes.status === 'fulfilled' && godRes.value.data.data?.length > 0) {
        setGodowns(godRes.value.data.data);
        setPoGodown((prev) => prev || godRes.value.data.data[0].name);
        setGrnGodown((prev) => prev || godRes.value.data.data[0].name);
        setRetGodown((prev) => prev || godRes.value.data.data[0].name);
      }
      if (varRes.status === 'fulfilled' && varRes.value.data.data?.length > 0) {
        setVariants(varRes.value.data.data);
        setPoVariant((prev) => prev || varRes.value.data.data[0].name);
        setGrnVariant((prev) => prev || varRes.value.data.data[0].name);
        setRetVariant((prev) => prev || varRes.value.data.data[0].name);
        const rate = String(varRes.value.data.data[0].purchase_price || 350);
        setPoRate(rate);
        setGrnRate(rate);
        setRetRate(rate);
      }
    } catch (err) {
      console.error('Failed to load procurement data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProcurementData();
  }, []);

  // Variant change handlers
  const handlePoVariantChange = (vName: string) => {
    setPoVariant(vName);
    const v = variants.find((item) => item.name === vName);
    if (v && v.purchase_price) setPoRate(String(v.purchase_price));
  };

  const handleGrnVariantChange = (vName: string) => {
    setGrnVariant(vName);
    const v = variants.find((item) => item.name === vName);
    if (v && v.purchase_price) setGrnRate(String(v.purchase_price));
  };

  const handleRetVariantChange = (vName: string) => {
    setRetVariant(vName);
    const v = variants.find((item) => item.name === vName);
    if (v && v.purchase_price) setRetRate(String(v.purchase_price));
  };

  // 1. Submit New Vendor
  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Vendor', {
        vendor_name: vendorName,
        contact_person: vendorContact,
        mobile: vendorMobile,
        email: vendorEmail,
        city: vendorCity,
        gst_number: vendorGst,
        credit_days: parseInt(vendorCreditDays, 10) || 30,
      });
      showToast(`Vendor "${vendorName}" created successfully!`, 'success', 'Vendor Registered');
      setIsNewVendorOpen(false);
      setVendorName('');
      setVendorContact('');
      setVendorMobile('');
      setVendorEmail('');
      setVendorCity('');
      setVendorGst('');
      fetchProcurementData();
    } catch (err: any) {
      console.error('Vendor creation error:', err);
      showToast(err.userMessage || 'Failed to create vendor. Please check inputs.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Submit New Purchase Order
  const handleCreatePo = async (e: React.FormEvent) => {
    e.preventDefault();
    const orderedPairs = parseInt(poOrderedPairs, 10) || 0;
    const rate = parseFloat(poRate) || 0;
    if (orderedPairs <= 0) {
      showToast('Ordered pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const delivery = poDeliveryDate || todayDate;
      const amount = orderedPairs * rate;
      const v = variants.find((item) => item.name === poVariant);

      await apiClient.post('/api/resource/Purchase Order', {
        vendor: poVendor,
        transaction_date: todayDate,
        expected_delivery_date: delivery,
        godown: poGodown,
        total_ordered_pairs: orderedPairs,
        grand_total: amount,
        docstatus: 1, // Submit PO
        items: [
          {
            product_variant: poVariant,
            item_name: v?.variant_name || poVariant,
            ordered_pairs: orderedPairs,
            purchase_rate: rate,
            amount: amount,
          },
        ],
      });

      showToast(`Purchase Order issued! Total: Rs ${amount.toLocaleString('en-IN')}`, 'success', 'PO Issued');
      setIsNewPoOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('PO creation error:', err);
      showToast(err.userMessage || 'Failed to create Purchase Order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 3. Submit New GRN Inward Receipt
  const handleCreateGrn = async (e: React.FormEvent) => {
    e.preventDefault();
    const recPairs = parseInt(grnReceivedPairs, 10) || 0;
    const accPairs = parseInt(grnAcceptedPairs, 10) || 0;
    const rejPairs = parseInt(grnRejectedPairs, 10) || 0;
    const rate = parseFloat(grnRate) || 0;

    if (accPairs <= 0) {
      showToast('Accepted pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const amount = accPairs * rate;
      const v = variants.find((item) => item.name === grnVariant);

      await apiClient.post('/api/resource/Goods Receipt Note', {
        vendor: grnVendor,
        purchase_order: grnPoRef || undefined,
        godown: grnGodown,
        posting_date: todayDate,
        total_received_pairs: recPairs,
        total_accepted_pairs: accPairs,
        total_rejected_pairs: rejPairs,
        total_amount: amount,
        docstatus: 1, // Inwards stock automatically via Stock Engine
        items: [
          {
            product_variant: grnVariant,
            item_name: v?.variant_name || grnVariant,
            barcode: v?.barcode || '',
            received_pairs: recPairs,
            accepted_pairs: accPairs,
            rejected_pairs: rejPairs,
            purchase_rate: rate,
            amount: amount,
          },
        ],
      });

      showToast(`GRN Inward processed! ${accPairs} pairs added to ${grnGodown}`, 'success', 'Stock Inwarded');
      setIsNewGrnOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('GRN creation error:', err);
      showToast(err.userMessage || 'Failed to process GRN. Verify permissions.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 4. Submit Vendor Return
  const handleCreateReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    const pairs = parseInt(retPairs, 10) || 0;
    const rate = parseFloat(retRate) || 0;
    if (pairs <= 0) {
      showToast('Return pairs must be greater than zero', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const amount = pairs * rate;
      const v = variants.find((item) => item.name === retVariant);

      await apiClient.post('/api/resource/Vendor Return', {
        vendor: retVendor,
        godown: retGodown,
        return_date: todayDate,
        return_reason: retReason,
        remarks: retNotes,
        total_return_pairs: pairs,
        total_amount: amount,
        docstatus: 1, // Deducts stock automatically via Stock Engine
        items: [
          {
            product_variant: retVariant,
            item_name: v?.variant_name || retVariant,
            barcode: v?.barcode || '',
            return_qty: pairs,
            rate_per_pair: rate,
            amount: amount,
            reason_notes: retNotes,
          },
        ],
      });

      showToast(`Vendor Return recorded! ${pairs} pairs deducted from ${retGodown}`, 'success', 'Goods Return Filed');
      setIsNewReturnOpen(false);
      fetchProcurementData();
    } catch (err: any) {
      console.error('Vendor return error:', err);
      showToast(err.userMessage || 'Failed to submit return. Verify sufficient godown stock.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Procurement & Supplier Operations
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Vendor management, Purchase Orders, Barcode-enabled GRN Inward, and Goods Return handling
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'grn' && (
            <button
              onClick={() => setIsNewGrnOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Inward GRN Receipt</span>
            </button>
          )}

          {activeTab === 'po' && (
            <button
              onClick={() => setIsNewPoOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Purchase Order</span>
            </button>
          )}

          {activeTab === 'vendors' && (
            <button
              onClick={() => setIsNewVendorOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-900/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Vendor</span>
            </button>
          )}

          {activeTab === 'returns' && (
            <button
              onClick={() => setIsNewReturnOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-rose-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Goods Return</span>
            </button>
          )}

          <button
            onClick={fetchProcurementData}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-3 pt-2 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('grn')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'grn'
              ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          <span>Goods Receipt (GRN) ({grns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('po')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'po'
              ? 'border-amber-500 text-amber-900 bg-amber-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Purchase Orders ({pos.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('vendors')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'vendors'
              ? 'border-slate-900 text-slate-950 bg-slate-100 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Vendor Directory ({vendors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('returns')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'returns'
              ? 'border-rose-600 text-rose-800 bg-rose-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Goods Return ({returns.length})</span>
        </button>
      </div>

      {/* TAB 1: GRN RECEIPTS TABLE */}
      {activeTab === 'grn' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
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
                  <th className="py-3 px-4 font-bold text-right">Rejected</th>
                  <th className="py-3 px-4 font-bold text-right">Total Amount</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      Loading GRN entries...
                    </td>
                  </tr>
                ) : grns.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      No Goods Receipt Notes inwarded yet. Click &quot;Inward GRN Receipt&quot; to receive stock!
                    </td>
                  </tr>
                ) : (
                  grns.map((g) => (
                    <tr key={g.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {g.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {g.vendor_name || g.vendor}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {g.godown}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {g.posting_date}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-700">
                        {g.total_received_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700">
                        {g.total_accepted_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right text-rose-600 font-semibold">
                        {g.total_rejected_pairs || 0}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        Rs {Number(g.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-emerald-50 text-emerald-700">
                          {g.docstatus === 1 ? 'Inwarded' : 'Draft'}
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

      {/* TAB 2: PURCHASE ORDERS TABLE */}
      {activeTab === 'po' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">PO Number</th>
                  <th className="py-3 px-4 font-bold">Vendor</th>
                  <th className="py-3 px-4 font-bold">Destination Godown</th>
                  <th className="py-3 px-4 font-bold">PO Date</th>
                  <th className="py-3 px-4 font-bold">Expected Delivery</th>
                  <th className="py-3 px-4 font-bold text-right">Ordered Pairs</th>
                  <th className="py-3 px-4 font-bold text-right">Grand Total</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      Loading Purchase Orders...
                    </td>
                  </tr>
                ) : pos.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No Purchase Orders found. Click &quot;New Purchase Order&quot; to issue one!
                    </td>
                  </tr>
                ) : (
                  pos.map((p) => (
                    <tr key={p.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {p.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {p.vendor_name || p.vendor}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.godown || 'Central'}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {p.transaction_date}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">
                        {p.expected_delivery_date || 'Standard'}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-700">
                        {p.total_ordered_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        Rs {Number(p.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-amber-50 text-amber-700">
                          {p.status || 'Active'}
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

      {/* TAB 3: VENDORS TABLE */}
      {activeTab === 'vendors' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Vendor ID</th>
                  <th className="py-3 px-4 font-bold">Company / Supplier Name</th>
                  <th className="py-3 px-4 font-bold">Contact Person</th>
                  <th className="py-3 px-4 font-bold">Mobile</th>
                  <th className="py-3 px-4 font-bold">City</th>
                  <th className="py-3 px-4 font-bold">GSTIN</th>
                  <th className="py-3 px-4 font-bold text-right">Credit Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.map((v) => (
                  <tr key={v.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                      {v.name}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {v.vendor_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {v.contact_person || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-mono">
                      {v.mobile || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {v.city || 'Gujarat'}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {v.gst_number || '24AAACK1234Z'}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-700">
                      {v.credit_days || 30} Days
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: GOODS RETURN TABLE */}
      {activeTab === 'returns' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Return Voucher</th>
                  <th className="py-3 px-4 font-bold">Vendor</th>
                  <th className="py-3 px-4 font-bold">Source Godown</th>
                  <th className="py-3 px-4 font-bold">Return Date</th>
                  <th className="py-3 px-4 font-bold">Reason Classification</th>
                  <th className="py-3 px-4 font-bold text-right">Return Pairs</th>
                  <th className="py-3 px-4 font-bold text-right">Debit Value</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {returns.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No vendor returns recorded. Click &quot;New Goods Return&quot; if items need to be returned for defects or sizing issues.
                    </td>
                  </tr>
                ) : (
                  returns.map((r) => (
                    <tr key={r.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {r.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {r.vendor_name || r.vendor}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {r.godown}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {r.return_date}
                      </td>
                      <td className="py-3 px-4 font-medium text-rose-700">
                        {r.return_reason}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-rose-700">
                        {r.total_return_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        Rs {Number(r.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-rose-50 text-rose-700">
                          {r.status || 'Submitted'}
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

      {/* MODAL 1: NEW INWARD GRN */}
      {isNewGrnOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <PackageCheck className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Inward Goods Receipt Note (GRN)</h3>
              </div>
              <button onClick={() => setIsNewGrnOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGrn} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Vendor *
                  </label>
                  <select
                    value={grnVendor}
                    onChange={(e) => setGrnVendor(e.target.value)}
                    className="w-full h-9 px-3 py-1.5 text-xs text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium shadow-xs cursor-pointer"
                  >
                    {vendors.length === 0 ? (
                      <option value="">No vendors found (register in Vendors tab)</option>
                    ) : (
                      vendors.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.vendor_name || v.name} ({v.city || 'Gujarat'})
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Destination Godown *
                  </label>
                  <select
                    value={grnGodown}
                    onChange={(e) => setGrnGodown(e.target.value)}
                    className="w-full h-9 px-3 py-1.5 text-xs text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium shadow-xs cursor-pointer"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name || g.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Purchase Order Ref (Optional)
                </label>
                <select
                  value={grnPoRef}
                  onChange={(e) => setGrnPoRef(e.target.value)}
                  className="w-full h-9 px-3 py-1.5 text-xs text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium shadow-xs cursor-pointer"
                >
                  <option value="">Direct Inward (Without PO)</option>
                  {pos.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name} — {p.vendor_name || p.vendor} ({p.total_ordered_pairs} pairs)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Product Variant (SKU) *
                </label>
                <select
                  value={grnVariant}
                  onChange={(e) => handleGrnVariantChange(e.target.value)}
                  className="w-full h-9 px-3 py-1.5 text-xs text-slate-900 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none bg-white font-medium shadow-xs cursor-pointer"
                >
                  {variants.length === 0 ? (
                    <option value="">No variants found</option>
                  ) : (
                    variants.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.item_code} — {v.variant_name} (Cost: Rs {v.purchase_price})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Received Pairs
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={grnReceivedPairs}
                    onChange={(e) => setGrnReceivedPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Accepted Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={grnAcceptedPairs}
                    onChange={(e) => setGrnAcceptedPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Rejected Pairs
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={grnRejectedPairs}
                    onChange={(e) => setGrnRejectedPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold text-rose-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Purchase Rate / Pair (Rs)
                </label>
                <input
                  type="number"
                  value={grnRate}
                  onChange={(e) => setGrnRate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:outline-none font-bold"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between items-center text-xs">
                <span className="text-emerald-900 font-medium">Inward Value ({grnAcceptedPairs} accepted pairs):</span>
                <span className="text-emerald-950 font-black text-sm">
                  Rs {(Number(grnAcceptedPairs || 0) * Number(grnRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewGrnOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Inwarding...' : 'Inward to Godown Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW PURCHASE ORDER */}
      {isNewPoOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Issue Purchase Order (PO)</h3>
              </div>
              <button onClick={() => setIsNewPoOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePo} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Vendor *
                  </label>
                  <select
                    value={poVendor}
                    onChange={(e) => setPoVendor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white font-medium"
                  >
                    {vendors.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.vendor_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Target Godown *
                  </label>
                  <select
                    value={poGodown}
                    onChange={(e) => setPoGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white font-medium"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Product Variant (SKU) *
                </label>
                <select
                  value={poVariant}
                  onChange={(e) => handlePoVariantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Ordered Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={poOrderedPairs}
                    onChange={(e) => setPoOrderedPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Rate / Pair (Rs) *
                  </label>
                  <input
                    type="number"
                    value={poRate}
                    onChange={(e) => setPoRate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Expected Delivery Date
                </label>
                <input
                  type="date"
                  value={poDeliveryDate}
                  onChange={(e) => setPoDeliveryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none font-medium"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex justify-between items-center text-xs">
                <span className="text-amber-900 font-medium">Estimated PO Total:</span>
                <span className="text-amber-950 font-black text-sm">
                  Rs {(Number(poOrderedPairs || 0) * Number(poRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewPoOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Issuing PO...' : 'Issue Purchase Order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: NEW VENDOR */}
      {isNewVendorOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
                  <Building className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Register Footwear Supplier / Vendor</h3>
              </div>
              <button onClick={() => setIsNewVendorOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateVendor} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Vendor / Supplier Company Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maruti Rubber & Polymer Works"
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    value={vendorContact}
                    onChange={(e) => setVendorContact(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={vendorMobile}
                    onChange={(e) => setVendorMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    City / State
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajkot, Gujarat"
                    value={vendorCity}
                    onChange={(e) => setVendorCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    GSTIN
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 24AAACM1234F1Z1"
                    value={vendorGst}
                    onChange={(e) => setVendorGst(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Credit Terms (Days)
                </label>
                <input
                  type="number"
                  value={vendorCreditDays}
                  onChange={(e) => setVendorCreditDays(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewVendorOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-900/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Registering...' : 'Register Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: NEW GOODS RETURN */}
      {isNewReturnOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Record Goods Return (Vendor Return)</h3>
              </div>
              <button onClick={() => setIsNewReturnOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Vendor *
                  </label>
                  <select
                    value={retVendor}
                    onChange={(e) => setRetVendor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none bg-white font-medium"
                  >
                    {vendors.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.vendor_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Source Godown *
                  </label>
                  <select
                    value={retGodown}
                    onChange={(e) => setRetGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none bg-white font-medium"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Product Variant (SKU) *
                </label>
                <select
                  value={retVariant}
                  onChange={(e) => handleRetVariantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none bg-white"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Return Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={retPairs}
                    onChange={(e) => setRetPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none font-bold text-rose-700"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Unit Purchase Rate (Rs)
                  </label>
                  <input
                    type="number"
                    value={retRate}
                    onChange={(e) => setRetRate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Return Reason Classification *
                </label>
                <select
                  value={retReason}
                  onChange={(e) => setRetReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none bg-white font-bold text-rose-800"
                >
                  <option value="Defective / Quality Issue">Defective / Sole or Stitching Flaw</option>
                  <option value="Wrong Size / Packaging">Wrong Size Assortment / Incorrect Box</option>
                  <option value="Color Mismatch">Color Shade Mismatch</option>
                  <option value="Excess Supply">Excess Supply Beyond PO</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Notes / Specific Flaw Details
                </label>
                <textarea
                  rows={2}
                  placeholder="Detail any defects observed during QC..."
                  value={retNotes}
                  onChange={(e) => setRetNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-rose-500/50 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 flex justify-between items-center text-xs">
                <span className="text-rose-900 font-medium">Debit Note Value ({retPairs} pairs):</span>
                <span className="text-rose-950 font-black text-sm">
                  Rs {(Number(retPairs || 0) * Number(retRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewReturnOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-rose-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Submitting Return...' : 'Submit Vendor Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
