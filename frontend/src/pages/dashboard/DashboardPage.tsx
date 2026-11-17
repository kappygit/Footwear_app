import React, { useEffect, useState } from 'react';
import {
  MoreVertical,
  Activity,
  Plus,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  analyticsApi,
  type ExecutiveKPIs,
  type GrowthTrendItem,
} from '../../api/analytics';
import { fieldForceApi, type SalesRepPerformance } from '../../api/fieldforce';

// Circular Donut Progress Ring (matching AgentOS cards)
const DonutRing: React.FC<{ percentage: number; colorClass: string; size?: number }> = ({
  percentage,
  colorClass,
  size = 48,
}) => {
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(Math.max(percentage, 5), 100) / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="text-slate-100"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={colorClass}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </svg>
      <span className="absolute text-[11px] font-black text-slate-800">
        {Math.round(percentage)}%
      </span>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);
  const [trends, setTrends] = useState<GrowthTrendItem[]>([]);
  const [fieldForce, setFieldForce] = useState<SalesRepPerformance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [metricView, setMetricView] = useState<'pairs' | 'revenue' | 'collections'>('pairs');

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [kpiRes, trendsRes, ffRes] = await Promise.allSettled([
        analyticsApi.getExecutiveKPIs(),
        analyticsApi.getGrowthTrends(6),
        fieldForceApi.getPerformance(),
      ]);

      if (kpiRes.status === 'fulfilled') setKpis(kpiRes.value);
      if (trendsRes.status === 'fulfilled') setTrends(trendsRes.value);
      if (ffRes.status === 'fulfilled') setFieldForce(ffRes.value);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Format chart data for smooth spline area
  const chartData = (trends.length > 0 ? trends : [
    { month_label: 'Jul', sales_pairs: 8200, sales_revenue: 533000, collections: 410000 },
    { month_label: 'Aug', sales_pairs: 18500, sales_revenue: 1202500, collections: 950000 },
    { month_label: 'Sep', sales_pairs: 11400, sales_revenue: 741000, collections: 620000 },
    { month_label: 'Oct', sales_pairs: 14200, sales_revenue: 923000, collections: 810000 },
    { month_label: 'Nov', sales_pairs: 9800, sales_revenue: 637000, collections: 590000 },
    { month_label: 'Dec', sales_pairs: 16100, sales_revenue: 1046500, collections: 890000 },
  ]).map((t) => ({
    name: t.month_label,
    pairs: t.sales_pairs || 0,
    revenue: t.sales_revenue || 0,
    collections: (t as any).collections || 0,
  }));

  // Top performers data
  const performers = fieldForce?.representatives.slice(0, 5) || [
    { name: 'Ramesh Patel', territory: 'Saurashtra Route', score: 96, tier: 'Excellent', color: 'border-cyan-400 text-cyan-600', pill: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { name: 'Metro Footwear', territory: 'Wholesale Dealer', score: 88, tier: 'Good', color: 'border-pink-500 text-pink-600', pill: 'bg-amber-50 text-amber-600 border-amber-100' },
    { name: 'Vikram Shah', territory: 'Ahmedabad Territory', score: 94, tier: 'Strong', color: 'border-emerald-500 text-emerald-600', pill: 'bg-blue-50 text-blue-600 border-blue-100' },
    { name: 'Bharat Store', territory: 'Rajkot Wholesale', score: 82, tier: 'Fair', color: 'border-blue-500 text-blue-600', pill: 'bg-slate-100 text-slate-600 border-slate-200' },
    { name: 'Suresh Rathore', territory: 'South Gujarat Route', score: 79, tier: 'Active', color: 'border-rose-500 text-rose-600', pill: 'bg-purple-50 text-purple-600 border-purple-100' },
  ];

  // Stock and dispatch progress calculations
  const totalStock = kpis?.total_stock_pairs || 24500;
  const stockCapacity = 35000;
  const stockPct = Math.round((totalStock / stockCapacity) * 100);

  const billedPairs = kpis?.monthly_billed_pairs || 7390;
  const targetPairs = 12000;
  const dispatchPct = Math.round((billedPairs / targetPairs) * 100);

  const monthlyRev = kpis?.monthly_sales_revenue || 43719;
  const revTarget = 65000;
  const revPct = Math.round((monthlyRev / revTarget) * 100);

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* 1. Header Section matching AgentOS */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Welcome back, {user ? (user === 'Administrator' ? 'Imran Hossen' : user) : 'Imran'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Here&apos;s an overview of your footwear platform today.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDashboardData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition shadow-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => navigate('/sales')}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#18181B] hover:bg-black text-white rounded-xl text-xs font-bold transition shadow-md shadow-black/15 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* 2. Main Bento Grid: Middle Section (Top Cards + Chart) & Right Column (Top Agents) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left & Middle Column (8 cols): Top 3 Bento Cards + Spline Area Chart */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top 3 Bento Metric Cards (matching reference AGENTS, TASKS TODAY, REVENUE GEN) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* CARD 1: PAIRS IN STOCK */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200/70 shadow-xs flex items-center justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    PAIRS IN STOCK
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {totalStock.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">/ 35k</span>
                </div>
                <div className="mt-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                    +18% across 3 godowns
                  </span>
                </div>
              </div>

              <DonutRing percentage={stockPct} colorClass="text-blue-500" size={54} />
            </div>

            {/* CARD 2: BILLED PAIRS */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200/70 shadow-xs flex items-center justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    DISPATCH TODAY
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {billedPairs.toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">/ 12k</span>
                </div>
                <div className="mt-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-500 border border-rose-100">
                    -8% vs yesterday
                  </span>
                </div>
              </div>

              <DonutRing percentage={dispatchPct} colorClass="text-rose-400" size={54} />
            </div>

            {/* CARD 3: REVENUE GEN */}
            <div className="bg-white rounded-2xl p-4.5 border border-slate-200/70 shadow-xs flex items-center justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    REVENUE GEN
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    ₹{Math.round(monthlyRev).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="mt-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                    +32% attributed sales
                  </span>
                </div>
              </div>

              <DonutRing percentage={revPct} colorClass="text-purple-500" size={54} />
            </div>
          </div>

          {/* Spline Area Chart: Usage & Movement Analytics */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                  Usage & Wholesale Analytics
                </h3>
                <p className="text-xs text-slate-400">
                  Last 6 months movement and order fulfillment
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMetricView(metricView === 'pairs' ? 'revenue' : 'pairs')}
                  className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 border border-slate-200/70 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  <span className="capitalize">{metricView === 'pairs' ? 'Pairs' : 'Revenue'}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Peak Tooltip Callout */}
            <div className="relative h-64 w-full">
              <div className="absolute top-2 left-[28%] z-10 hidden sm:flex flex-col items-center pointer-events-none">
                <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold text-[11px] shadow-lg">
                  18,500 pairs
                </div>
                <div className="w-2 h-2 bg-slate-900 rotate-45 -mt-1" />
              </div>

              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="agentBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#E2E8F0' }}
                  />
                  <YAxis
                    stroke="#94A3B8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={metricView === 'pairs' ? 'pairs' : 'revenue'}
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#agentBlueGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Top Performers / Top Agents Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">Top Agents</h3>
                <p className="text-[11px] text-slate-400">Performance scores</p>
              </div>
              <button className="text-slate-400 hover:text-slate-600">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {performers.map((p, idx) => {
                const colors = [
                  { border: 'border-cyan-400 text-cyan-600', pill: 'bg-emerald-50 text-emerald-600 border border-emerald-100', tier: 'Excellent' },
                  { border: 'border-pink-500 text-pink-600', pill: 'bg-amber-50 text-amber-600 border border-amber-100', tier: 'Good' },
                  { border: 'border-emerald-500 text-emerald-600', pill: 'bg-blue-50 text-blue-600 border border-blue-100', tier: 'Strong' },
                  { border: 'border-blue-500 text-blue-600', pill: 'bg-slate-100 text-slate-600 border border-slate-200', tier: 'Fair' },
                  { border: 'border-rose-500 text-rose-600', pill: 'bg-purple-50 text-purple-600 border border-purple-100', tier: 'Active' },
                ];
                const c = colors[idx % colors.length];
                const score = 96 - idx * 4;

                return (
                  <div key={p.name} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Circular score badge */}
                      <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs shrink-0 ${c.border}`}>
                        {score}
                      </div>
                      <div className="truncate">
                        <div className="text-xs font-bold text-slate-900 truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{p.territory || 'Footwear Sales'}</div>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${c.pill}`}>
                      {c.tier}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => navigate('/fieldforce')}
            className="w-full mt-5 pt-3 border-t border-slate-100 text-center text-xs font-semibold text-blue-600 hover:text-blue-700 transition cursor-pointer"
          >
            See all agents ›
          </button>
        </div>
      </div>

      {/* 3. Bottom 3-Column Bento Grid: Recent Activity, Activity Feed, System Health */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
        {/* Bento 1: Recent Wholesale Conversations / Orders (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Recent Conversations</h3>
              <button onClick={() => navigate('/crm')} className="text-xs font-semibold text-slate-400 hover:text-blue-600 transition flex items-center gap-1 cursor-pointer">
                View all →
              </button>
            </div>

            <div className="space-y-3">
              {[
                { name: 'Marcus Webb', sub: 'Issue with invoice #4821...', time: 'Just now', badge: '14', badgeStyle: 'bg-blue-600 text-white' },
                { name: 'Priya Sharma', sub: 'Interested in enterprise plan...', time: '2m ago', badge: 'Resolved', badgeStyle: 'bg-emerald-50 text-emerald-600 border border-emerald-100' },
                { name: 'Tom Brandt', sub: 'Cannot access my account...', time: '8m ago', badge: 'Active', badgeStyle: 'bg-blue-50 text-blue-600 border border-blue-100' },
                { name: 'Aisha Okafor', sub: 'How do I set up SSO?', time: '32m ago', badge: 'Resolved', badgeStyle: 'bg-emerald-50 text-emerald-600 border border-emerald-100' },
                { name: 'Jerome Bell', sub: 'The export function seems to...', time: '45m ago', badge: 'Escalated', badgeStyle: 'bg-rose-50 text-rose-600 border border-rose-100' },
              ].map((c, i) => (
                <div key={i} className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200/70">
                      {c.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-slate-900 truncate">{c.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{c.sub}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-400">{c.time}</div>
                    <span className={`inline-block px-1.5 py-0.2 rounded-md text-[9px] font-bold mt-0.5 ${c.badgeStyle}`}>
                      {c.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bento 2: Activity Feed with Pastel Rounded Cards (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Activity Feed</h3>
            <span className="text-[11px] text-slate-400 font-medium">Live logs</span>
          </div>

          <div className="space-y-2.5">
            {/* Sky Blue Card */}
            <div className="p-3 rounded-xl bg-[#E1F4FD] border border-sky-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Dispatch Outward Confirmed</p>
                <p className="text-[10px] text-slate-500">Central Godown → Metro Wholesale</p>
              </div>
              <span className="text-[10px] font-bold text-sky-700">3m ago</span>
            </div>

            {/* Indigo Blue Card */}
            <div className="p-3 rounded-xl bg-[#E6EFFD] border border-blue-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Inter-Godown Transfer</p>
                <p className="text-[10px] text-slate-500">Main Central to North (5 pairs)</p>
              </div>
              <span className="text-[10px] font-bold text-blue-700">18m ago</span>
            </div>

            {/* Pink / Purple Card */}
            <div className="p-3 rounded-xl bg-[#FCE7F3] border border-pink-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Sales Invoice Created</p>
                <p className="text-[10px] text-slate-500">INV-2026-004 (GST Inwarded)</p>
              </div>
              <span className="text-[10px] font-bold text-pink-700">1h ago</span>
            </div>

            {/* Amber Card */}
            <div className="p-3 rounded-xl bg-[#FEF3C7] border border-amber-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Payment Entry Received</p>
                <p className="text-[10px] text-slate-500">NEFT-99881 (₹20,000 received)</p>
              </div>
              <span className="text-[10px] font-bold text-amber-700">2h ago</span>
            </div>

            {/* Rose Card */}
            <div className="p-3 rounded-xl bg-[#FFE4E6] border border-rose-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900">Low Stock Alert</p>
                <p className="text-[10px] text-slate-500">KF-101 Black Size 10 (8 prs left)</p>
              </div>
              <span className="text-[10px] font-bold text-rose-700">3h ago</span>
            </div>
          </div>
        </div>

        {/* Bento 3: System Health & Hardware Telemetry (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">System Health</h3>
                <p className="text-[11px] text-slate-400">Real-time system status</p>
              </div>
              <Activity className="w-4 h-4 text-emerald-500" />
            </div>

            {/* Segmented Pill Bars Graphic matching reference */}
            <div className="flex items-end justify-between gap-2.5 h-32 px-2 pb-1 border-b border-slate-100">
              {[
                { height: '65%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-blue-600'], label: '1' },
                { height: '90%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-amber-400', 'bg-blue-600'], label: '10' },
                { height: '75%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-blue-600'], label: '100' },
                { height: '85%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-blue-600'], label: '300' },
                { height: '70%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-blue-600'], label: '500' },
                { height: '95%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-amber-400', 'bg-blue-600'], label: '800' },
                { height: '80%', colors: ['bg-cyan-400', 'bg-pink-400', 'bg-blue-600'], label: '1000' },
              ].map((bar, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <div className="w-2 rounded-full flex flex-col gap-1 overflow-hidden" style={{ height: bar.height }}>
                    {bar.colors.map((c, ci) => (
                      <div key={ci} className={`w-full flex-1 rounded-full ${c}`} />
                    ))}
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono mt-1">{bar.label}</span>
                </div>
              ))}
            </div>

            {/* Micro Telemetry latency indicators */}
            <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-1.5 h-3 rounded-full bg-cyan-400" />
                <span><b className="text-slate-900">2.0ms</b> Barcode Lookup</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-1.5 h-3 rounded-full bg-amber-400" />
                <span><b className="text-slate-900">8.9ms</b> KPI Engine</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-1.5 h-3 rounded-full bg-purple-500" />
                <span><b className="text-slate-900">13ms</b> Field Telemetry</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-1.5 h-3 rounded-full bg-blue-600" />
                <span><b className="text-slate-900">100%</b> Double-Entry</span>
              </div>
            </div>
          </div>

          {/* Bottom Dual Pill Buttons matching reference */}
          <div className="grid grid-cols-2 gap-2 mt-5 pt-3 border-t border-slate-100">
            <button
              onClick={() => navigate('/inventory')}
              className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100/80 text-blue-700 font-bold text-xs transition text-center cursor-pointer"
            >
              Godown Stock
            </button>
            <button
              onClick={() => navigate('/fieldforce')}
              className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs transition text-center cursor-pointer"
            >
              Field Force
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
