import React, { useEffect, useState } from 'react';
import { Warehouse, ScanLine, ShieldAlert } from 'lucide-react';
import { apiClient } from '../../api/client';

export const InventoryPage: React.FC = () => {
  const [stockList, setStockList] = useState<any[]>([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeResult, setBarcodeResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchStock = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/resource/Godown Stock?fields=["name","godown","product_variant","item_code","current_qty","minimum_stock_level","last_updated"]&limit_page_length=100');
      setStockList(res.data.data || []);
    } catch (err) {
      console.error('Failed to load godown stock:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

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

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Multi-Godown Inventory & Live Stock
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time balance across Central, North, and South Godowns with negative stock prevention
          </p>
        </div>

        <button
          onClick={fetchStock}
          className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          Refresh Stock
        </button>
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
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition shrink-0"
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
          <button onClick={() => setBarcodeResult(null)} className="text-slate-400 hover:text-slate-600 font-bold">✕</button>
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
    </div>
  );
};
