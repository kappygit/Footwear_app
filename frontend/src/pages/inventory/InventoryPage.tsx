import React, { useEffect, useState } from 'react';
import {
  Warehouse,
  ScanLine,
  ShieldAlert,
  ArrowRightLeft,
  X,
  Package,
  Truck,
  Send,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner';

const DEFAULT_GODOWNS = [
  { name: 'Main Godown (Central)', godown_name: 'Main Godown (Central)' },
  { name: 'Godown 2 (North)', godown_name: 'Godown 2 (North)' },
  { name: 'Godown 3 (South)', godown_name: 'Godown 3 (South)' },
];

export const InventoryPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'stock' | 'dispatch'>('stock');
  const [stockList, setStockList] = useState<any[]>([]);
  const [godowns, setGodowns] = useState<any[]>(DEFAULT_GODOWNS);
  const [variants, setVariants] = useState<any[]>([]);
  const [distributors, setDistributors] = useState<any[]>([]);
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeResult, setBarcodeResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Transfer Modal
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromGodown, setFromGodown] = useState('Main Godown (Central)');
  const [toGodown, setToGodown] = useState('Godown 2 (North)');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [transferQty, setTransferQty] = useState('5');

  // Dispatch Modal
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [dispDistributor, setDispDistributor] = useState('');
  const [dispGodown, setDispGodown] = useState('Main Godown (Central)');
  const [dispVariant, setDispVariant] = useState('');
  const [dispPairs, setDispPairs] = useState('30');
  const [dispRate, setDispRate] = useState('650');
  const [dispTransporter, setDispTransporter] = useState('Shree Tirupati Logistics');
  const [dispVehicle, setDispVehicle] = useState('GJ-03-BW-4455');
  const [dispLrNo, setDispLrNo] = useState('LR-99881');
  const [dispCity, setDispCity] = useState('Ahmedabad');

  const [submitting, setSubmitting] = useState(false);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const [stockRes, godownsRes, variantsRes, distRes, dispRes] = await Promise.allSettled([
        apiClient.get(
          '/api/resource/Godown Stock?fields=["name","godown","product_variant","item_code","current_qty","minimum_stock_level","last_updated"]&limit_page_length=100'
        ),
        apiClient.get('/api/resource/Godown?fields=["name","godown_name"]&limit_page_length=20'),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","selling_price"]&limit_page_length=100'
        ),
        apiClient.get('/api/resource/Distributor?fields=["name","distributor_name","city"]&limit_page_length=50'),
        apiClient.get(
          '/api/resource/Distributor Dispatch?fields=["name","distributor","distributor_name","dispatch_date","godown","transporter_name","vehicle_no","lr_no","total_pairs","total_amount","status","docstatus"]&limit_page_length=50&order_by=creation desc'
        ),
      ]);

      if (stockRes.status === 'fulfilled') setStockList(stockRes.value.data.data || []);
      if (godownsRes.status === 'fulfilled' && godownsRes.value.data.data?.length > 0) {
        setGodowns(godownsRes.value.data.data);
      }
      if (variantsRes.status === 'fulfilled' && variantsRes.value.data.data?.length > 0) {
        setVariants(variantsRes.value.data.data);
        setSelectedVariant((prev) => prev || variantsRes.value.data.data[0].name);
        setDispVariant((prev) => prev || variantsRes.value.data.data[0].name);
        setDispRate(String(variantsRes.value.data.data[0].selling_price || 650));
      }
      if (distRes.status === 'fulfilled' && distRes.value.data.data?.length > 0) {
        setDistributors(distRes.value.data.data);
        setDispDistributor((prev) => prev || distRes.value.data.data[0].name);
        setDispCity(distRes.value.data.data[0].city || 'Ahmedabad');
      }
      if (dispRes.status === 'fulfilled') setDispatches(dispRes.value.data.data || []);
    } catch (err) {
      console.error('Failed to load godown stock:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  // Hardware Scanner Integration (USB / Bluetooth)
  useBarcodeScanner({
    onScan: async (code) => {
      setBarcodeInput(code);
      try {
        const res = await apiClient.get('/api/method/mahi.stock_engine.resolve_barcode', {
          params: { barcode: code },
        });
        setBarcodeResult(res.data.message);
      } catch (err) {
        console.error('Scan resolution error:', err);
      }
    },
  });

  const handleBarcodeLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    try {
      const res = await apiClient.get('/api/method/mahi.stock_engine.resolve_barcode', {
        params: { barcode: barcodeInput.trim() },
      });
      setBarcodeResult(res.data.message);
    } catch (err) {
      console.error('Barcode error:', err);
      setBarcodeResult({ found: false, error: 'Failed to scan' });
    }
  };

  // Find available stock for the transfer source
  const currentAvailableInSource =
    stockList.find((s) => s.godown === fromGodown && s.product_variant === selectedVariant)
      ?.current_qty || 0;

  // Find available stock for the dispatch source
  const currentAvailableInDispatchGodown =
    stockList.find((s) => s.godown === dispGodown && s.product_variant === dispVariant)
      ?.current_qty || 0;

  const handleDispVariantChange = (varName: string) => {
    setDispVariant(varName);
    const found = variants.find((v) => v.name === varName);
    if (found && found.selling_price) {
      setDispRate(String(found.selling_price));
    }
  };

  const handleDispDistributorChange = (distName: string) => {
    setDispDistributor(distName);
    const found = distributors.find((d) => d.name === distName);
    if (found && found.city) {
      setDispCity(found.city);
    }
  };

  // 1. Execute Inter-Godown Transfer
  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(transferQty, 10);
    if (qty <= 0) {
      showToast('Transfer quantity must be greater than zero', 'warning');
      return;
    }
    if (fromGodown === toGodown) {
      showToast('Source and destination godowns must be different', 'warning');
      return;
    }
    if (qty > currentAvailableInSource) {
      showToast(
        `Insufficient stock in ${fromGodown}. Available: ${currentAvailableInSource} pairs, requested: ${qty} pairs.`,
        'error',
        'Stock Unavailable'
      );
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];

      await apiClient.post('/api/resource/Godown Transfer', {
        from_godown: fromGodown,
        to_godown: toGodown,
        transfer_date: todayDate,
        total_transfer_pairs: qty,
        docstatus: 1, // Automatically transfers stock via Stock Ledger Engine
        items: [
          {
            product_variant: selectedVariant,
            transfer_qty: qty,
          },
        ],
      });

      showToast(`Transferred ${qty} pairs from ${fromGodown} to ${toGodown}!`, 'success', 'Transfer Complete');
      setIsTransferOpen(false);
      fetchStock();
    } catch (err: any) {
      console.error('Transfer execution error:', err);
      showToast(err.userMessage || 'Transfer failed. Please check permissions.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // 2. Execute Distributor Dispatch (Outward)
  const handleExecuteDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const pairs = parseInt(dispPairs, 10);
    const rate = parseFloat(dispRate) || 0;
    if (pairs <= 0) {
      showToast('Dispatch pairs must be greater than zero', 'warning');
      return;
    }
    if (pairs > currentAvailableInDispatchGodown) {
      showToast(
        `Insufficient stock in ${dispGodown}. Available: ${currentAvailableInDispatchGodown} pairs, requested dispatch: ${pairs} pairs.`,
        'error',
        'Stock Unavailable'
      );
      return;
    }

    setSubmitting(true);
    try {
      const todayDate = new Date().toISOString().split('T')[0];
      const amount = pairs * rate;
      const v = variants.find((item) => item.name === dispVariant);

      await apiClient.post('/api/resource/Distributor Dispatch', {
        distributor: dispDistributor,
        godown: dispGodown,
        dispatch_date: todayDate,
        posting_time: '12:00:00',
        transporter_name: dispTransporter,
        vehicle_no: dispVehicle,
        lr_no: dispLrNo,
        destination_city: dispCity,
        total_pairs: pairs,
        total_amount: amount,
        status: 'Dispatched',
        docstatus: 1, // Automatically deducts stock via Stock Ledger Engine
        items: [
          {
            product_variant: dispVariant,
            item_name: v?.variant_name || dispVariant,
            barcode: v?.barcode || '',
            available_stock: currentAvailableInDispatchGodown,
            dispatch_pairs: pairs,
            selling_rate: rate,
            amount: amount,
          },
        ],
      });

      showToast(`Outward Dispatch of ${pairs} pairs to ${dispDistributor} confirmed!`, 'success', 'Dispatch Complete');
      setIsDispatchOpen(false);
      fetchStock();
    } catch (err: any) {
      console.error('Dispatch execution error:', err);
      showToast(err.userMessage || 'Dispatch failed. Check stock availability.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Multi-Godown Inventory & Dispatch
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time warehouse pair balances, hardware scanner lookup, inter-godown transfers & outward dispatches
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'stock' ? (
            <button
              onClick={() => setIsTransferOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-900/20 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4 text-amber-400" />
              <span>Inter-Godown Transfer</span>
            </button>
          ) : (
            <button
              onClick={() => setIsDispatchOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>New Outward Dispatch</span>
            </button>
          )}

          <button
            onClick={fetchStock}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh Stock
          </button>
        </div>
      </div>

      {/* Barcode Quick Scan Strip */}
      <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
            <ScanLine className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Hardware Barcode Scanner
              </h3>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                LISTENER ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Scan barcode or type 12-digit code (`890...`) to resolve SKU instantly (&lt;10ms)
            </p>
          </div>
        </div>

        <form onSubmit={handleBarcodeLookup} className="flex items-center gap-2 max-w-sm w-full">
          <input
            type="text"
            placeholder="890123450001..."
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shrink-0"
          >
            Lookup
          </button>
        </form>
      </div>

      {/* Barcode Result Banner */}
      {barcodeResult && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between transition-all ${
            barcodeResult.found
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          {barcodeResult.found ? (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-sm">
                  {barcodeResult.variant.item_code} — {barcodeResult.variant.variant_name}
                </p>
                <p className="text-[11px] text-emerald-800 font-mono mt-0.5">
                  Design: {barcodeResult.variant.product_design} | Barcode: {barcodeResult.barcode} |
                  MRP: ₹{barcodeResult.variant.mrp} | Wholesale: ₹{barcodeResult.variant.selling_price}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <span className="font-semibold">{barcodeResult.error || 'Barcode not found'}</span>
            </div>
          )}

          <button
            onClick={() => setBarcodeResult(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-3 pt-2 gap-2 text-xs font-bold">
        <button
          onClick={() => setActiveTab('stock')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'stock'
              ? 'border-slate-900 text-slate-950 bg-slate-100 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Warehouse className="w-4 h-4" />
          <span>Live Godown Balances ({stockList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('dispatch')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition cursor-pointer ${
            activeTab === 'dispatch'
              ? 'border-blue-600 text-blue-800 bg-blue-50/50 rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Outward Dispatches ({dispatches.length})</span>
        </button>
      </div>

      {/* TAB 1: GODOWN STOCK TABLE */}
      {activeTab === 'stock' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Godown</th>
                  <th className="py-3 px-4 font-bold">Item SKU</th>
                  <th className="py-3 px-4 font-bold">Variant Name</th>
                  <th className="py-3 px-4 font-bold text-right">Current Stock (Pairs)</th>
                  <th className="py-3 px-4 font-bold text-right">Safety Threshold</th>
                  <th className="py-3 px-4 font-bold text-center">Health Status</th>
                  <th className="py-3 px-4 font-bold text-right">Last Movement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Loading live godown stock...
                    </td>
                  </tr>
                ) : stockList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No stock records found. Receive stock via Goods Receipt Note (GRN) to populate.
                    </td>
                  </tr>
                ) : (
                  stockList.map((stk) => {
                    const isLow = stk.current_qty < stk.minimum_stock_level;
                    return (
                      <tr key={stk.name} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {stk.godown}
                        </td>
                        <td className="py-3 px-4 font-mono font-medium text-slate-600">
                          {stk.item_code}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {stk.product_variant}
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900">
                          {stk.current_qty} pairs
                        </td>
                        <td className="py-3 px-4 text-right text-slate-500 font-medium">
                          {stk.minimum_stock_level} pairs
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                              isLow ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {isLow ? 'Low Stock' : 'Optimal'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400">
                          {stk.last_updated ? stk.last_updated.split(' ')[0] : 'Today'}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: OUTWARD DISPATCHES TABLE */}
      {activeTab === 'dispatch' && (
        <div className="bg-white rounded-b-2xl border border-t-0 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Dispatch Voucher</th>
                  <th className="py-3 px-4 font-bold">Distributor</th>
                  <th className="py-3 px-4 font-bold">Source Godown</th>
                  <th className="py-3 px-4 font-bold">Date</th>
                  <th className="py-3 px-4 font-bold">Transporter / LR No</th>
                  <th className="py-3 px-4 font-bold">Vehicle No</th>
                  <th className="py-3 px-4 font-bold text-right">Dispatched Pairs</th>
                  <th className="py-3 px-4 font-bold text-right">Dispatch Value</th>
                  <th className="py-3 px-4 font-bold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dispatches.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      No outward dispatches recorded yet. Click &quot;New Outward Dispatch&quot; to ship orders!
                    </td>
                  </tr>
                ) : (
                  dispatches.map((d) => (
                    <tr key={d.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {d.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {d.distributor_name || d.distributor}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {d.godown}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {d.dispatch_date}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <div>{d.transporter_name || 'Direct Transport'}</div>
                        {d.lr_no && <span className="text-[10px] text-slate-400 font-mono">{d.lr_no}</span>}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {d.vehicle_no || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-blue-700">
                        {d.total_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900">
                        Rs {Number(d.total_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-blue-50 text-blue-700">
                          {d.status || 'Dispatched'}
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

      {/* MODAL 1: INTER-GODOWN TRANSFER */}
      {isTransferOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-800 flex items-center justify-center">
                  <ArrowRightLeft className="w-4 h-4 text-amber-500" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Inter-Godown Stock Transfer</h3>
              </div>
              <button
                onClick={() => setIsTransferOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteTransfer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Source Godown
                  </label>
                  <select
                    value={fromGodown}
                    onChange={(e) => setFromGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none bg-white font-medium"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Destination Godown
                  </label>
                  <select
                    value={toGodown}
                    onChange={(e) => setToGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none bg-white font-medium"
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
                  Product Variant (SKU)
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none bg-white font-medium"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Available in <span className="font-semibold text-slate-700">{fromGodown}</span>:{' '}
                  <span className="font-bold text-slate-900">{currentAvailableInSource} pairs</span>
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Transfer Quantity (Pairs)
                </label>
                <input
                  type="number"
                  min={1}
                  max={currentAvailableInSource}
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900/50 focus:outline-none font-bold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || currentAvailableInSource === 0}
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-md shadow-slate-900/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Transferring...' : 'Execute Stock Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: NEW OUTWARD DISPATCH */}
      {isDispatchOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Outward Dispatch to Distributor</h3>
              </div>
              <button
                onClick={() => setIsDispatchOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteDispatch} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Select Distributor *
                  </label>
                  <select
                    value={dispDistributor}
                    onChange={(e) => handleDispDistributorChange(e.target.value)}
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
                    Source Godown *
                  </label>
                  <select
                    value={dispGodown}
                    onChange={(e) => setDispGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white font-medium"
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
                  value={dispVariant}
                  onChange={(e) => handleDispVariantChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none bg-white font-medium"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  Available in <span className="font-semibold text-slate-700">{dispGodown}</span>:{' '}
                  <span className="font-bold text-blue-700">{currentAvailableInDispatchGodown} pairs</span>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Dispatch Pairs *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={currentAvailableInDispatchGodown}
                    value={dispPairs}
                    onChange={(e) => setDispPairs(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Selling Rate / Pair (Rs)
                  </label>
                  <input
                    type="number"
                    value={dispRate}
                    onChange={(e) => setDispRate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Transporter Name
                  </label>
                  <input
                    type="text"
                    value={dispTransporter}
                    onChange={(e) => setDispTransporter(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Vehicle Number
                  </label>
                  <input
                    type="text"
                    value={dispVehicle}
                    onChange={(e) => setDispVehicle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Lorry Receipt (LR) No
                  </label>
                  <input
                    type="text"
                    value={dispLrNo}
                    onChange={(e) => setDispLrNo(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Destination City
                  </label>
                  <input
                    type="text"
                    value={dispCity}
                    onChange={(e) => setDispCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 flex justify-between items-center text-xs">
                <span className="text-blue-900 font-medium">Outward Value ({dispPairs} pairs):</span>
                <span className="text-blue-950 font-black text-sm">
                  Rs {(Number(dispPairs || 0) * Number(dispRate || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDispatchOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || currentAvailableInDispatchGodown === 0}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-blue-600/20 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Confirming Dispatch...' : 'Confirm Outward Dispatch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
