import React, { useEffect, useState } from 'react';
import { Footprints, Search, QrCode, Tag, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../../api/client';

export const CatalogPage: React.FC = () => {
  const [designs, setDesigns] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const [dRes, vRes] = await Promise.all([
          apiClient.get('/api/resource/Product Design?fields=["name","design_name","category","purchase_price","selling_price","mrp","is_active"]&limit_page_length=50'),
          apiClient.get('/api/resource/Product Variant?fields=["name","variant_name","item_code","barcode","color","size","purchase_price","selling_price","mrp"]&limit_page_length=100'),
        ]);
        setDesigns(dRes.data.data || []);
        setVariants(vRes.data.data || []);
      } catch (err) {
        console.error('Failed to load catalog:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  const filteredVariants = variants.filter(
    (v) =>
      v.variant_name?.toLowerCase().includes(search.toLowerCase()) ||
      v.barcode?.includes(search) ||
      v.color?.toLowerCase().includes(search.toLowerCase()) ||
      v.item_code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Footwear Catalog & Variant Matrix
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            500+ designs, SKU generation (Design → Color → Size), and 12-digit barcodes
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by SKU, color, or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Footprints className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Product Designs</p>
            <p className="text-xl font-black text-slate-900">{designs.length} Models</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Tag className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Active Variants (SKUs)</p>
            <p className="text-xl font-black text-slate-900">{variants.length} SKUs</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Barcoded Items</p>
            <p className="text-xl font-black text-slate-900">{variants.filter((v) => v.barcode).length} / {variants.length}</p>
          </div>
        </div>
      </div>

      {/* Variants Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">
            Product Variants Matrix ({filteredVariants.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Standard Code128 / EAN barcodes (Prefix: 890)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Item SKU</th>
                <th className="py-3 px-4 font-bold">Variant Name</th>
                <th className="py-3 px-4 font-bold">Color</th>
                <th className="py-3 px-4 font-bold">Size</th>
                <th className="py-3 px-4 font-bold">Barcode (Code128)</th>
                <th className="py-3 px-4 font-bold text-right">Purchase Price</th>
                <th className="py-3 px-4 font-bold text-right">Selling Price</th>
                <th className="py-3 px-4 font-bold text-right">MRP</th>
                <th className="py-3 px-4 font-bold text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Loading footwear catalog from Frappe...
                  </td>
                </tr>
              ) : filteredVariants.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No matching variants found.
                  </td>
                </tr>
              ) : (
                filteredVariants.map((v) => (
                  <tr key={v.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {v.item_code}
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {v.variant_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-medium text-slate-700">
                        {v.color}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-semibold">
                      Size {v.size}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-800">
                      <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1.5 w-fit">
                        <QrCode className="w-3 h-3 text-slate-500" />
                        {v.barcode}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      Rs {Number(v.purchase_price || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-700">
                      Rs {Number(v.selling_price || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      Rs {Number(v.mrp || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-[11px]">
                        <CheckCircle2 className="w-3 h-3" /> Active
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
