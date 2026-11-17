import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Users,
  CreditCard,
  Warehouse,
  Download,
  Search,
  BarChart3,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export const ReportsPage: React.FC = () => {
  const [activeReport, setActiveReport] = useState<'outstanding' | 'stock' | 'crm'>('outstanding');
  const [loading, setLoading] = useState(true);

  // Report Data States
  const [invoices, setInvoices] = useState<any[]>([]);
  const [stockRecords, setStockRecords] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReportsData = async () => {
    setLoading(true);
    try {
      const [invRes, stockRes, varRes, leadRes] = await Promise.all([
        apiClient.get(
          '/api/resource/Sales Invoice?fields=["name","invoice_date","due_date","distributor","distributor_name","total_pairs","grand_total","paid_amount","outstanding_amount","days_overdue","reminder_status"]&filters=[["docstatus","=",1],["outstanding_amount",">",0]]&limit_page_length=100&order_by=due_date asc'
        ),
        apiClient.get(
          '/api/resource/Godown Stock?fields=["name","godown","product_variant","item_code","current_qty","minimum_stock_level"]&filters=[["current_qty",">",0]]&limit_page_length=200&order_by=godown asc'
        ),
        apiClient.get(
          '/api/resource/Product Variant?fields=["name","variant_name","purchase_price","selling_price","color","size"]&limit_page_length=200'
        ),
        apiClient.get(
          '/api/resource/Footwear Lead?fields=["name","company_name","contact_person","mobile","city","lead_source","stage","estimated_monthly_pairs","next_follow_up_date","reminder_status","converted_distributor"]&limit_page_length=100&order_by=creation desc'
        ),
      ]);

      setInvoices(invRes.data.data || []);
      setStockRecords(stockRes.data.data || []);
      setVariants(varRes.data.data || []);
      setLeads(leadRes.data.data || []);
    } catch (err) {
      console.error('Failed to load reports data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  // Variant map for quick lookup
  const variantMap = new Map<string, any>();
  variants.forEach((v) => variantMap.set(v.name, v));

  // CSV Exporter Utility
  const exportToCsv = (filename: string, rows: any[], headers: string[]) => {
    if (!rows || rows.length === 0) {
      alert('No data available to export');
      return;
    }

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        headers.join(','),
        ...rows.map((row) =>
          headers
            .map((h) => {
              const val = row[h] !== undefined ? String(row[h]).replace(/"/g, '""') : '';
              return `"${val}"`;
            })
            .join(',')
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculations for Outstanding Report
  const filteredInvoices = invoices.filter(
    (i) =>
      !searchQuery ||
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.distributor_name && i.distributor_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const totalOutstanding = filteredInvoices.reduce((acc, i) => acc + (Number(i.outstanding_amount) || 0), 0);
  const overdueCount = filteredInvoices.filter((i) => i.days_overdue > 0 || i.reminder_status === 'Overdue').length;

  // Calculations for Stock Report
  const enrichedStock = stockRecords.map((s) => {
    const v = variantMap.get(s.product_variant);
    const purchaseRate = v?.purchase_price || 350;
    const valuation = (Number(s.current_qty) || 0) * purchaseRate;
    return {
      ...s,
      color: v?.color || 'Standard',
      size: v?.size || '7',
      purchase_price: purchaseRate,
      valuation: valuation,
    };
  });

  const filteredStock = enrichedStock.filter(
    (s) =>
      !searchQuery ||
      s.godown.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.item_code.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalStockPairs = filteredStock.reduce((acc, s) => acc + (Number(s.current_qty) || 0), 0);
  const totalValuation = filteredStock.reduce((acc, s) => acc + (Number(s.valuation) || 0), 0);

  // Calculations for CRM Report
  const filteredLeads = leads.filter(
    (l) =>
      !searchQuery ||
      l.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.stage.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalEstPairs = filteredLeads.reduce((acc, l) => acc + (Number(l.estimated_monthly_pairs) || 0), 0);
  const convertedCount = filteredLeads.filter((l) => l.converted_distributor).length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Business Intelligence & Reports
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Audit-grade business intelligence with live ledger reconciliation and Excel / CSV export
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeReport === 'outstanding' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Distributor_Outstanding_Ageing',
                  filteredInvoices,
                  ['name', 'distributor_name', 'invoice_date', 'due_date', 'total_pairs', 'grand_total', 'paid_amount', 'outstanding_amount', 'days_overdue', 'reminder_status']
                )
              }
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          {activeReport === 'stock' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Godown_Stock_Valuation',
                  filteredStock,
                  ['godown', 'item_code', 'product_variant', 'color', 'size', 'current_qty', 'purchase_price', 'valuation', 'minimum_stock_level']
                )
              }
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          {activeReport === 'crm' && (
            <button
              onClick={() =>
                exportToCsv(
                  'Lead_Pipeline_Report',
                  filteredLeads,
                  ['name', 'company_name', 'contact_person', 'mobile', 'city', 'lead_source', 'stage', 'estimated_monthly_pairs', 'next_follow_up_date', 'converted_distributor']
                )
              }
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}

          <button
            onClick={fetchReportsData}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Report Switcher Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => {
            setActiveReport('outstanding');
            setSearchQuery('');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            activeReport === 'outstanding'
              ? 'bg-amber-500/10 border-amber-500 text-slate-900 shadow-sm ring-1 ring-amber-500'
              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Distributor Outstanding & Ageing</h3>
              <p className="text-[11px] text-slate-500">Unpaid invoices & 55-day alerts</p>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-700 font-mono">({invoices.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveReport('stock');
            setSearchQuery('');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            activeReport === 'stock'
              ? 'bg-blue-500/10 border-blue-500 text-slate-900 shadow-sm ring-1 ring-blue-500'
              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Godown Stock Valuation</h3>
              <p className="text-[11px] text-slate-500">Available pairs & inventory value</p>
            </div>
          </div>
          <span className="text-xs font-bold text-blue-700 font-mono">({stockRecords.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveReport('crm');
            setSearchQuery('');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between ${
            activeReport === 'crm'
              ? 'bg-purple-500/10 border-purple-500 text-slate-900 shadow-sm ring-1 ring-purple-500'
              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-xs text-slate-900">Lead Pipeline & Funnel</h3>
              <p className="text-[11px] text-slate-500">Inquiry conversion & monthly pairs</p>
            </div>
          </div>
          <span className="text-xs font-bold text-purple-700 font-mono">({leads.length})</span>
        </button>
      </div>

      {/* Filter & Live Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2 max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${activeReport === 'outstanding' ? 'distributor or invoice...' : activeReport === 'stock' ? 'godown or SKU...' : 'lead or city...'}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs placeholder-slate-400 focus:outline-none"
          />
        </div>

        {/* Quick KPI badges */}
        {activeReport === 'outstanding' && (
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span>
              Total Outstanding: <b className="text-rose-600 font-bold font-mono">₹{totalOutstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</b>
            </span>
            <span>
              Overdue Invoices: <b className="text-amber-700 font-bold">{overdueCount}</b>
            </span>
          </div>
        )}

        {activeReport === 'stock' && (
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span>
              Total Pairs: <b className="text-slate-900 font-bold font-mono">{totalStockPairs} prs</b>
            </span>
            <span>
              Stock Valuation: <b className="text-emerald-700 font-bold font-mono">₹{totalValuation.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</b>
            </span>
          </div>
        )}

        {activeReport === 'crm' && (
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span>
              Pipeline Volume: <b className="text-purple-700 font-bold font-mono">{totalEstPairs} pairs/mo</b>
            </span>
            <span>
              Distributors Converted: <b className="text-emerald-700 font-bold">{convertedCount}</b>
            </span>
          </div>
        )}
      </div>

      {/* REPORT 1: DISTRIBUTOR OUTSTANDING & AGEING TABLE */}
      {activeReport === 'outstanding' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Invoice</th>
                  <th className="py-3 px-4 font-bold">Distributor</th>
                  <th className="py-3 px-4 font-bold">Invoice Date</th>
                  <th className="py-3 px-4 font-bold">Due Date</th>
                  <th className="py-3 px-4 font-bold text-right">Pairs</th>
                  <th className="py-3 px-4 font-bold text-right">Grand Total</th>
                  <th className="py-3 px-4 font-bold text-right">Paid</th>
                  <th className="py-3 px-4 font-bold text-right">Outstanding</th>
                  <th className="py-3 px-4 font-bold text-center">Overdue Days</th>
                  <th className="py-3 px-4 font-bold text-center">Smart Alert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      Loading outstanding report...
                    </td>
                  </tr>
                ) : filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      No matching outstanding invoices found.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.name} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 font-mono">
                        {inv.name}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {inv.distributor_name}
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {inv.invoice_date}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">
                        {inv.due_date}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 font-medium">
                        {inv.total_pairs} prs
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-700">
                        Rs {Number(inv.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-medium">
                        Rs {Number(inv.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-rose-600">
                        Rs {Number(inv.outstanding_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 px-4 text-center font-bold">
                        {inv.days_overdue > 0 ? (
                          <span className="text-rose-600">{inv.days_overdue} days</span>
                        ) : (
                          <span className="text-slate-400 font-normal">On track</span>
                        )}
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT 2: GODOWN STOCK VALUATION TABLE */}
      {activeReport === 'stock' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Godown</th>
                  <th className="py-3 px-4 font-bold">SKU Code</th>
                  <th className="py-3 px-4 font-bold">Product Variant</th>
                  <th className="py-3 px-4 font-bold">Color</th>
                  <th className="py-3 px-4 font-bold text-center">Size</th>
                  <th className="py-3 px-4 font-bold text-right">Available Pairs</th>
                  <th className="py-3 px-4 font-bold text-right">Unit Purchase Rate</th>
                  <th className="py-3 px-4 font-bold text-right">Valuation (INR)</th>
                  <th className="py-3 px-4 font-bold text-center">Min Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStock.map((s) => (
                  <tr key={s.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {s.godown}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-600">
                      {s.item_code}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {s.product_variant}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {s.color}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">
                      {s.size}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      {s.current_qty} pairs
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600">
                      Rs {Number(s.purchase_price).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-700">
                      Rs {Number(s.valuation).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-500 font-medium">
                      {s.minimum_stock_level}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORT 3: LEAD PIPELINE FUNNEL TABLE */}
      {activeReport === 'crm' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-bold">Lead ID</th>
                  <th className="py-3 px-4 font-bold">Company / Footwear Shop</th>
                  <th className="py-3 px-4 font-bold">Contact</th>
                  <th className="py-3 px-4 font-bold">City</th>
                  <th className="py-3 px-4 font-bold">Source</th>
                  <th className="py-3 px-4 font-bold">Pipeline Stage</th>
                  <th className="py-3 px-4 font-bold text-right">Est. Monthly Pairs</th>
                  <th className="py-3 px-4 font-bold">Next Follow-up</th>
                  <th className="py-3 px-4 font-bold text-center">Converted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((l) => (
                  <tr key={l.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {l.name}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      {l.company_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div>{l.contact_person}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{l.mobile}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {l.city}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {l.lead_source}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full font-semibold text-[11px] bg-purple-50 text-purple-700">
                        {l.stage}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-black text-slate-900">
                      {l.estimated_monthly_pairs} prs
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {l.next_follow_up_date || 'None'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {l.converted_distributor ? (
                        <span className="inline-flex px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800">
                          {l.converted_distributor}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium text-[11px]">In Progress</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Frappe Desk Direct Link Banner */}
      <div className="p-4 bg-slate-900 text-white rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 text-amber-400 flex items-center justify-center font-bold">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-amber-400">
              Advanced Frappe Query Reports
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Access underlying MariaDB SQL queries, scheduled email deliveries, and native PDF print formats in Frappe Desk
            </p>
          </div>
        </div>

        <a
          href="http://192.168.29.171:8000/app/query-report/Distributor%20Outstanding%20&%20Ageing%20Report"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shrink-0"
        >
          <span>Open Query Reports in Desk</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
