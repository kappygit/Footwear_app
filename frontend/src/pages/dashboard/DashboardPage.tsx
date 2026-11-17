import React, { useEffect, useState } from 'react';
import {
  Package,
  TrendingUp,
  CreditCard,
  Users,
  ScanLine,
  UserPlus,
  Receipt,
  Truck,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  analyticsApi,
  type ExecutiveKPIs,
  type GrowthTrendItem,
  type TopPurchaser,
  type LeadFunnelData,
} from '../../api/analytics';

export const DashboardPage: React.FC = () => {
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [trends, setTrends] = useState<GrowthTrendItem[]>([]);
  const [topPurchasers, setTopPurchasers] = useState<TopPurchaser[]>([]);
  const [funnelData, setFunnelData] = useState<LeadFunnelData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [kpiRes, trendsRes, purchasersRes, funnelRes] = await Promise.all([
        analyticsApi.getExecutiveKPIs(),
        analyticsApi.getGrowthTrends(6),
        analyticsApi.getDistributorAnalytics(5),
        analyticsApi.getLeadFunnel(),
      ]);

      setKpis(kpiRes);
      setTrends(trendsRes);
      setTopPurchasers(purchasersRes.highest_purchasing || []);
      setFunnelData(funnelRes);
    } catch (err) {
      console.error('Failed to load analytics data:', err);
      setError('Could not connect to Frappe analytics engine. Please ensure Frappe bench is running.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner & Quick Refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Karishma Footwear Executive Dashboard
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time financial, multi-godown inventory, and CRM pipeline intelligence
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Live Stock */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Godown Stock
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">
              {kpis ? `${kpis.total_stock_pairs.toLocaleString()} pairs` : '—'}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Valuation: <b className="text-slate-800">Rs {kpis ? kpis.total_stock_valuation.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}</b>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Central, North & South Godowns</span>
            <span className="text-emerald-600 font-semibold">Live Synced</span>
          </div>
        </div>

        {/* 2. Monthly Sales Revenue */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Monthly Sales
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">
              Rs {kpis ? kpis.monthly_sales_revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Billed Volume: <b className="text-slate-800">{kpis ? kpis.monthly_billed_pairs : 0} pairs</b> across {kpis ? kpis.monthly_invoice_count : 0} invoices
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>GST Tax Invoices</span>
            <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" /> Growth
            </span>
          </div>
        </div>

        {/* 3. Distributor Outstanding */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Distributor Outstanding
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">
              Rs {kpis ? kpis.total_distributor_outstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '—'}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Overdue: <b className="text-rose-600">Rs {kpis ? kpis.overdue_outstanding.toLocaleString('en-IN') : '0.00'}</b> ({kpis ? kpis.overdue_invoice_count : 0} invoices)
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>60-Day Credit Term</span>
            <span className="text-amber-600 font-semibold">55-Day Alerts</span>
          </div>
        </div>

        {/* 4. CRM Pipeline */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active CRM Leads
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-black text-slate-900">
              {kpis ? `${kpis.active_leads} leads` : '—'}
            </p>
            <p className="text-xs font-medium text-slate-500">
              Due Today: <b className="text-amber-600">{kpis ? kpis.leads_due_today : 0}</b> | Overdue: <b className="text-rose-600">{kpis ? kpis.overdue_leads : 0}</b>
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Conversion Rate: <b className="text-slate-800">{funnelData ? `${funnelData.summary.conversion_rate_percent}%` : '—'}</b></span>
            <span className="text-purple-600 font-semibold">9 Funnel Stages</span>
          </div>
        </div>
      </div>

      {/* Quick Operations Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2">
            Quick Actions
          </span>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition">
            <ScanLine className="w-3.5 h-3.5 text-amber-400" />
            <span>Scan Barcode (890...)</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 text-slate-950 rounded-xl text-xs font-semibold hover:bg-amber-600 transition">
            <UserPlus className="w-3.5 h-3.5" />
            <span>New Lead</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl text-xs font-semibold transition border border-blue-200">
            <Receipt className="w-3.5 h-3.5" />
            <span>Create Quotation</span>
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-semibold transition border border-emerald-200">
            <Truck className="w-3.5 h-3.5" />
            <span>Inward GRN</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Last automated daily scheduler run completed</span>
        </div>
      </div>

      {/* Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth Trends Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Monthly Growth & Cashflow Trends
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Sales Revenue vs Procurement Spend vs Collections (INR)
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
              Last 6 Months
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month_label" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(value: any) => [`Rs ${Number(value || 0).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '0.75rem',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="sales_revenue" name="Sales Revenue" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="purchase_spend" name="Procurement Spend" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collections" name="Collections" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Funnel Stages Widget */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Lead Pipeline Funnel
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Conversion progress across stages
              </p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
              {funnelData ? `${funnelData.summary.total_leads} Total` : '—'}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {funnelData?.funnel.map((stage) => {
              const maxLeads = Math.max(...funnelData.funnel.map((s) => s.lead_count), 1);
              const pct = (stage.lead_count / maxLeads) * 100;
              return (
                <div key={stage.stage_name} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          stage.stage_type === 'Won'
                            ? 'bg-emerald-500'
                            : stage.stage_type === 'Lost'
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                        }`}
                      />
                      {stage.stage_name}
                    </span>
                    <span className="font-bold text-slate-900">
                      {stage.lead_count} <span className="text-[10px] text-slate-400 font-normal">({stage.estimated_monthly_pairs} pairs)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        stage.stage_type === 'Won'
                          ? 'bg-emerald-500'
                          : stage.stage_type === 'Lost'
                          ? 'bg-rose-500'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Wholesale Buyers Widget */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Top Purchasing Distributors
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Ranked by total wholesale revenue and pair volume
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            60-Day Credit Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="pb-3 font-bold">Distributor</th>
                <th className="pb-3 font-bold">Location</th>
                <th className="pb-3 font-bold text-right">Total Pairs</th>
                <th className="pb-3 font-bold text-right">Invoiced Amount</th>
                <th className="pb-3 font-bold text-right">Outstanding</th>
                <th className="pb-3 font-bold text-center">Orders</th>
                <th className="pb-3 font-bold text-right">Avg Order Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topPurchasers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-400">
                    No distributor purchase history recorded yet.
                  </td>
                </tr>
              ) : (
                topPurchasers.map((dp) => (
                  <tr key={dp.distributor} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 font-bold text-slate-900">
                      {dp.distributor_name}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {dp.distributor}
                      </span>
                    </td>
                    <td className="py-3 text-slate-600">
                      {dp.city || '—'}, {dp.state || '—'}
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900">
                      {dp.total_pairs_purchased.toLocaleString()} pairs
                    </td>
                    <td className="py-3 text-right font-bold text-slate-900">
                      Rs {dp.total_purchased_amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 text-right">
                      {dp.current_outstanding > 0 ? (
                        <span className="font-bold text-rose-600">
                          Rs {dp.current_outstanding.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-semibold">Cleared (₹0)</span>
                      )}
                    </td>
                    <td className="py-3 text-center font-semibold text-slate-700">
                      {dp.total_orders}
                    </td>
                    <td className="py-3 text-right font-medium text-slate-600">
                      Rs {dp.avg_order_value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
