import React, { useEffect, useState } from 'react';
import {
  Warehouse,
  ScanLine,
  ShieldAlert,
  ArrowRightLeft,
  X,
  Package,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useBarcodeScanner } from '../../hooks/useBarcodeScanner';

export const InventoryPage: React.FC = () => {
  const [stockList, setStockList] = useState<any[]>([]);
  const [godowns, setGodowns] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeResult, setBarcodeResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Transfer Modal
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [fromGodown, setFromGodown] = useState('Main Godown (Central)');
  const [toGodown, setToGodown] = useState('Godown 2 (North)');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [transferQty, setTransferQty] = useState('5');
  const [submitting, setSubmitting] = useState(false);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const [stockRes, godownsRes, variantsRes] = await Promise.all([
        apiClient.get('/api/resource/Godown Stock?fields=["name","godown","product_variant","item_code","current_qty","minimum_stock_level","last_updated"]&limit_page_length=100'),
        apiClient.get('/api/resource/Godown?fields=["name","godown_name"]&limit_page_length=20'),
        apiClient.get('/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode"]&limit_page_length=100'),
      ]);
      setStockList(stockRes.data.data || []);
      setGodowns(godownsRes.data.data || []);
      setVariants(variantsRes.data.data || []);
      if (variantsRes.data.data?.length > 0) {
        setSelectedVariant(variantsRes.data.data[0].name);
      }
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

  // Find available stock for the selected variant in fromGodown
  const currentAvailableInSource = stockList.find(
    (s) => s.godown === fromGodown && s.product_variant === selectedVariant
  )?.current_qty || 0;

  const handleExecuteTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(transferQty, 10);
    if (qty <= 0) {
      alert('Transfer quantity must be greater than zero');
      return;
    }
    if (fromGodown === toGodown) {
      alert('Source and destination godowns must be different');
      return;
    }
    if (qty > currentAvailableInSource) {
      alert(`Insufficient stock! ${fromGodown} only has ${currentAvailableInSource} pairs available.`);
      return;
    }

    setSubmitting(true);
    try {
      const variantObj = variants.find((v) => v.name === selectedVariant);
      const todayDate = new Date().toISOString().split('T')[0];

      // Submit Godown Transfer directly to Frappe
      await apiClient.post('/api/resource/Godown Transfer', {
        source_godown: fromGodown,
        target_godown: toGodown,
        transfer_date: todayDate,
        posting_time: '12:00:00',
        docstatus: 1, // Submit
        items: [
          {
            product_variant: selectedVariant,
            item_code: variantObj?.item_code || selectedVariant,
            barcode: variantObj?.barcode || '',
            transfer_pairs: qty,
          },
        ],
      });

      alert(`Successfully transferred ${qty} pairs from ${fromGodown} to ${toGodown}!`);
      setIsTransferOpen(false);
      fetchStock();
    } catch (err: any) {
      console.error('Transfer error:', err);
      alert('Failed to execute stock transfer. Ensure you are signed in as an Inventory Manager.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Multi-Godown Inventory & Stock
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time balance across Central, North, and South Godowns with negative stock prevention
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTransferOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Inter-Godown Transfer</span>
          </button>
          <button
            onClick={fetchStock}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh Stock
          </button>
        </div>
      </div>

      {/* Barcode Fast Resolver Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
            <ScanLine className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Hardware Barcode Scanner Lookup</h2>
            <p className="text-xs text-slate-400">Scan or enter 12-digit barcode / SKU for sub-10ms godown stock breakdown</p>
          </div>
        </div>

        <form onSubmit={handleBarcodeLookup} className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Scan barcode e.g. 89000000002"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 w-full md:w-64"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition shrink-0 cursor-pointer"
          >
            Lookup
          </button>
        </form>
      </div>

      {/* Barcode Result Notification */}
      {barcodeResult && (
        <div className={`p-4 rounded-xl border text-xs leading-relaxed flex items-start justify-between ${
          barcodeResult.found ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
        }`}>
          <div>
            <p className="font-bold text-sm mb-1">
              {barcodeResult.found ? `✓ Match Found: ${barcodeResult.variant_name} (${barcodeResult.item_code})` : '✕ Barcode Not Found'}
            </p>
            {barcodeResult.found && (
              <p>
                Selling Rate: <b>Rs {barcodeResult.selling_price}</b> | Total Available: <b>{barcodeResult.total_available_pairs} pairs</b> across godowns: {JSON.stringify(barcodeResult.stock_by_godown)}
              </p>
            )}
          </div>
          <button onClick={() => setBarcodeResult(null)} className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer">✕</button>
        </div>
      )}

      {/* Godowns Stock Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">
            Godown Stock Balances ({stockList.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Strict double-entry stock ledger trail
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Godown</th>
                <th className="py-3 px-4 font-bold">SKU</th>
                <th className="py-3 px-4 font-bold">Product Variant</th>
                <th className="py-3 px-4 font-bold text-right">Available Stock</th>
                <th className="py-3 px-4 font-bold text-right">Min Stock Alert</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Loading godown inventory from Frappe...
                  </td>
                </tr>
              ) : stockList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No stock records found.
                  </td>
                </tr>
              ) : (
                stockList.map((s) => {
                  const isLow = s.current_qty <= (s.minimum_stock_level || 0) && s.current_qty > 0;
                  const isZero = s.current_qty === 0;
                  return (
                    <tr key={s.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <Warehouse className="w-3.5 h-3.5 text-amber-600" />
                        {s.godown}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">
                        {s.item_code}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">
                        {s.product_variant}
                      </td>
                      <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                        {s.current_qty} pairs
                      </td>
                      <td className="py-3 px-4 text-right text-slate-500 font-medium">
                        {s.minimum_stock_level || 0} pairs
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isZero ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-semibold bg-rose-50 px-2 py-0.5 rounded-full">
                            <ShieldAlert className="w-3 h-3" /> Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 text-amber-600 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">
                            Low Stock Alert
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                            Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: INTER-GODOWN TRANSFER */}
      {isTransferOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                  <ArrowRightLeft className="w-4 h-4" />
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
                    Source Godown (From)
                  </label>
                  <select
                    value={fromGodown}
                    onChange={(e) => setFromGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white font-medium"
                  >
                    {godowns.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.godown_name || g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Target Godown (To)
                  </label>
                  <select
                    value={toGodown}
                    onChange={(e) => setToGodown(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white font-medium"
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
                  Product Variant (SKU)
                </label>
                <select
                  value={selectedVariant}
                  onChange={(e) => setSelectedVariant(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white"
                >
                  {variants.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.item_code} — {v.variant_name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Stock Indicator */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600 flex items-center gap-1.5 font-medium">
                  <Package className="w-4 h-4 text-amber-600" />
                  Available in {fromGodown}:
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {currentAvailableInSource} pairs
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Quantity to Transfer (Pairs) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={currentAvailableInSource || 1}
                  value={transferQty}
                  onChange={(e) => setTransferQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none font-bold text-slate-900"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || currentAvailableInSource === 0}
                  className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 rounded-xl shadow-sm transition cursor-pointer"
                >
                  {submitting ? 'Transferring...' : 'Execute Transfer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
