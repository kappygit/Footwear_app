import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Compass,
  Footprints,
  Sparkles,
  BarChart2,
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
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { analyticsApi, type ExecutiveKPIs } from '../../api/analytics';
import { fieldForceApi } from '../../api/fieldforce';

// 31-Day Simulated High-Fidelity Curve Data matching the Fitonist chart
const REVENUE_CURVE_DATA = [
  { day: 1, revenue: 3.2, pairs: 2.1, tooltipRev: '₹2,100', tooltipPairs: '180' },
  { day: 4, revenue: 4.1, pairs: 2.8, tooltipRev: '₹2,650', tooltipPairs: '220' },
  { day: 8, revenue: 3.5, pairs: 2.4, tooltipRev: '₹2,400', tooltipPairs: '210' },
  { day: 12, revenue: 3.1, pairs: 2.3, tooltipRev: '₹2,350', tooltipPairs: '195' },
  { day: 16, revenue: 2.8, pairs: 2.2, tooltipRev: '₹2,120', tooltipPairs: '190' },
  { day: 20, revenue: 4.4, pairs: 3.2, tooltipRev: '₹2,894', tooltipPairs: '287' },
  { day: 24, revenue: 3.9, pairs: 3.5, tooltipRev: '₹2,750', tooltipPairs: '260' },
  { day: 28, revenue: 4.3, pairs: 3.8, tooltipRev: '₹2,920', tooltipPairs: '295' },
  { day: 31, revenue: 4.1, pairs: 3.6, tooltipRev: '₹2,840', tooltipPairs: '270' },
];

// Bar Chart Daily Channel Data (Mon to Sun)
const WEEKLY_CHANNEL_DATA = [
  { day: 'Mon', wholesale: 380, retail: 190, isPeak: false },
  { day: 'Tue', wholesale: 410, retail: 210, isPeak: false },
  { day: 'Wed', wholesale: 390, retail: 180, isPeak: false },
  { day: 'Thu', wholesale: 440, retail: 230, isPeak: false },
  { day: 'Fri', wholesale: 562, retail: 286, isPeak: true },
  { day: 'Sat', wholesale: 480, retail: 240, isPeak: false },
  { day: 'Sun', wholesale: 210, retail: 140, isPeak: false },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [kpis, setKpis] = useState<ExecutiveKPIs | null>(null);

  // Time range toggles (smooth layoutId)
  const [revenueRange, setRevenueRange] = useState<'Today' | 'Week' | 'Month' | 'Range'>('Month');
  const [installRange, setInstallRange] = useState<'Today' | 'Week' | 'Month' | 'Range'>('Week');
  const [selectedGender, setSelectedGender] = useState<'Male' | 'Female' | 'Kids'>('Male');

  const fetchDashboardData = async () => {
    try {
      const [kpiRes] = await Promise.allSettled([
        analyticsApi.getExecutiveKPIs(),
        fieldForceApi.getPerformance(),
      ]);

      if (kpiRes.status === 'fulfilled' && kpiRes.value) {
        setKpis(kpiRes.value);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalPairsDispatched = kpis?.monthly_billed_pairs || 79675;
  const activeOrdersCount = 312;
  const totalWeeklyDispatches = 4365;

  // Custom Chart Tooltip matching Fitonist dark pills
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="flex items-center gap-2 pointer-events-none drop-shadow-md">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-full shadow-lg border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-violet-400" />
            <span>{data.tooltipRev}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 text-white text-xs font-semibold rounded-full shadow-lg border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>{data.tooltipPairs}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Calendar matrix days 1 to 31
  const calendarDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const activeHighlightedDays = [13, 14, 15, 16, 17, 18, 19];

  // Motion animation variants
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: 'easeOut',
      },
    },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 max-w-[1600px] mx-auto pb-10"
    >
      {/* ─────────────────────────────────────────────────────────────
          ROW 1: REVENUE (DUAL AREA + CALENDAR) & CHANNEL DISPATCHES
      ────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CARD 1: REVENUE & PRODUCTION (8 of 12 columns) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          className="lg:col-span-8 bg-white rounded-[28px] p-7 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 relative flex flex-col justify-between"
        >
          {/* Card Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Revenue</h2>
            </div>

            {/* Segmented Time Range Pill */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-100/90 p-1 rounded-full border border-slate-200/50">
                {(['Today', 'Week', 'Month', 'Range'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setRevenueRange(tab)}
                    className="relative px-3.5 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer focus:outline-none"
                  >
                    {revenueRange === tab && (
                      <motion.div
                        layoutId="revPillActive"
                        className="absolute inset-0 bg-white rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        revenueRange === tab ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {tab}
                    </span>
                  </button>
                ))}
              </div>

              {/* Month Picker Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/80 hover:bg-slate-100 rounded-full text-xs font-medium text-slate-700 cursor-pointer border border-slate-200/50 transition-colors">
                <span>November 2026</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </div>

              {/* Diagonal Action Link */}
              <button
                onClick={() => navigate('/sales')}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
                title="View Sales Ledger"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Big KPI Numbers */}
          <div className="grid grid-cols-2 gap-8 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                  {totalPairsDispatched.toLocaleString('en-IN')}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                  <span>2.4%</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-1">This month (Pairs dispatched)</p>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                  {activeOrdersCount}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                  <span>4.7%</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-1">Daily wholesale consignments</p>
            </div>
          </div>

          {/* Split Area: 65% Dual-Curve AreaChart + 35% Mini Heatmap Calendar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Left: Dual AreaChart */}
            <div className="md:col-span-8 h-56 relative">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_CURVE_DATA} margin={{ top: 25, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 500 }}
                  />
                  <YAxis hide domain={[1, 5.5]} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#94A3B8', strokeDasharray: '4 4' }} />
                  <Area
                    type="natural"
                    dataKey="revenue"
                    stroke="#8B5CF6"
                    strokeWidth={2.8}
                    fill="url(#purpleGradient)"
                  />
                  <Area
                    type="natural"
                    dataKey="pairs"
                    stroke="#F59E0B"
                    strokeWidth={2.8}
                    fill="url(#goldGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>

              {/* Center Tracking Pill indicator matching Fitonist */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 pointer-events-none">
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  <span>₹2,894</span>
                </div>
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold shadow-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span>287</span>
                </div>
              </div>
            </div>

            {/* Right: Integrated Mini Heatmap Calendar */}
            <div className="md:col-span-4 bg-slate-50/70 border border-slate-200/60 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                {/* Calendar Days 1-7 header */}
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-2">
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                  <span>5</span>
                  <span>6</span>
                  <span>7</span>
                </div>

                {/* 31 Days Matrix */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {calendarDays.map((d) => {
                    const isHighlighted = activeHighlightedDays.includes(d);
                    return (
                      <div
                        key={d}
                        className={`h-6 rounded-md text-[10px] flex items-center justify-center font-medium transition-transform hover:scale-110 ${
                          isHighlighted
                            ? 'bg-violet-600 text-white font-bold shadow-[0_2px_6px_rgba(139,92,246,0.35)]'
                            : 'text-slate-400 hover:bg-slate-200/60'
                        }`}
                      >
                        {d}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Big Callout Stat underneath */}
              <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                <div>
                  <div className="text-xl font-black text-slate-900 tabular-nums">
                    ₹18,434
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">Daily peak collection</div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-xs flex items-center justify-center text-slate-500">
                  <BarChart2 className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CARD 2: CHANNEL DISPATCHES & INSTALLS (4 of 12 columns) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          className="lg:col-span-4 bg-white rounded-[28px] p-7 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 flex flex-col justify-between"
        >
          {/* Card Top Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Installs & Dispatches</h2>

            {/* Segmented Time Range Pill */}
            <div className="flex items-center bg-slate-100/90 p-1 rounded-full border border-slate-200/50">
              {(['Today', 'Week', 'Month'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setInstallRange(tab)}
                  className="relative px-3 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer focus:outline-none"
                >
                  {installRange === tab && (
                    <motion.div
                      layoutId="installPillActive"
                      className="absolute inset-0 bg-white rounded-full shadow-[0_2px_6px_rgba(0,0,0,0.06)]"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span
                    className={`relative z-10 ${
                      installRange === tab ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {tab}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Big Stat + Channel Summary Cards */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular-nums tracking-tight">
                {totalWeeklyDispatches.toLocaleString('en-IN')}
              </div>
              <p className="text-xs text-slate-400 font-medium mt-1">This week dispatch volume</p>
            </div>

            {/* Two Frosted Channel Tiles */}
            <div className="flex items-center gap-2">
              {/* Wholesale B2B */}
              <div className="bg-gradient-to-tr from-violet-50 to-indigo-50/60 border border-violet-100/80 rounded-2xl p-2.5 text-center min-w-[70px]">
                <div className="text-[10px] text-violet-700 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-600" />
                  B2B
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                  2,876
                </div>
              </div>

              {/* Retail / Stockists */}
              <div className="bg-gradient-to-tr from-amber-50 to-yellow-50/60 border border-amber-100/80 rounded-2xl p-2.5 text-center min-w-[70px]">
                <div className="text-[10px] text-amber-700 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Retail
                </div>
                <div className="text-sm font-extrabold text-slate-900 mt-0.5 tabular-nums">
                  1,489
                </div>
              </div>
            </div>
          </div>

          {/* Custom Stylized Vertical Pill Bar Columns */}
          <div className="h-44 flex items-end justify-between gap-2.5 px-2 pb-2 pt-6">
            {WEEKLY_CHANNEL_DATA.map((item) => (
              <div key={item.day} className="flex-1 flex flex-col items-center h-full justify-end group">
                {/* Floating Value Pill for Peak Day (Fri) */}
                {item.isPeak && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="mb-1.5 flex flex-col items-center"
                  >
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-bold shadow-md">
                      {item.wholesale}
                    </span>
                  </motion.div>
                )}

                {/* Vertical Bar Stack */}
                <div
                  className={`w-full max-w-[28px] rounded-2xl flex flex-col justify-end overflow-hidden transition-all duration-300 ${
                    item.isPeak
                      ? 'bg-violet-600 shadow-[0_4px_16px_rgba(139,92,246,0.35)]'
                      : 'bg-slate-100 hover:bg-slate-200 border border-slate-200/50'
                  }`}
                  style={{ height: `${(item.wholesale / 600) * 100}%` }}
                >
                  {/* Amber Base Segment */}
                  <div
                    className={`w-full ${item.isPeak ? 'bg-amber-400' : 'bg-slate-200'}`}
                    style={{ height: `${(item.retail / item.wholesale) * 40}%` }}
                  />
                </div>

                {/* Day Label */}
                <span
                  className={`text-[11px] mt-2 font-medium ${
                    item.isPeak ? 'text-slate-900 font-bold' : 'text-slate-400'
                  }`}
                >
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ROW 2: POPULAR MODELS, CATEGORY SPLIT (BUBBLES), TERRITORY MAP
      ────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* CARD 3: POPULAR FOOTWEAR MODELS (4 of 12 columns) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          className="md:col-span-4 bg-white rounded-[28px] p-6 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 flex flex-col justify-between"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Popular models</h3>

            {/* Category Dropdown Pill */}
            <div className="relative">
              <button
                onClick={() => setSelectedGender((prev) => (prev === 'Male' ? 'Female' : prev === 'Female' ? 'Kids' : 'Male'))}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-100/90 hover:bg-slate-200 rounded-full text-xs font-semibold text-slate-700 cursor-pointer border border-slate-200/50 transition-colors"
              >
                <span>{selectedGender}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Model Items List */}
          <div className="space-y-3.5">
            {[
              {
                id: 'KF-102',
                name: 'KF-102 Sport Sandal',
                tag: 'EVA Sole',
                detail: '20 Sizes Available',
                pairs: '39k',
                bg: 'from-violet-500/10 to-indigo-500/10',
              },
              {
                id: 'KF-204',
                name: 'KF-204 Comfort Slide',
                tag: 'Memory Foam',
                detail: '15 Sizes Available',
                pairs: '31k',
                bg: 'from-amber-500/10 to-orange-500/10',
              },
              {
                id: 'KF-301',
                name: 'KF-301 School Classic',
                tag: 'PVC High Grip',
                detail: '12 Sizes Available',
                pairs: '27k',
                bg: 'from-emerald-500/10 to-teal-500/10',
              },
            ].map((model) => (
              <div
                key={model.id}
                onClick={() => navigate('/catalog')}
                className="flex items-center justify-between p-2.5 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${model.bg} flex items-center justify-center shrink-0 border border-slate-200/60`}
                  >
                    <Footprints className="w-5 h-5 text-slate-700 group-hover:scale-110 transition-transform" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {model.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-600">
                        {model.tag}
                      </span>
                      <span className="text-[10px] text-slate-400">{model.detail}</span>
                    </div>
                  </div>
                </div>

                {/* Big Pill Badge Stat */}
                <div className="px-3.5 py-1.5 rounded-xl bg-violet-50 border border-violet-100 text-slate-900 font-extrabold text-sm tabular-nums shadow-xs">
                  {model.pairs}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              onClick={() => navigate('/catalog')}
              className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Explore all 500+ SKU variants →
            </button>
          </div>
        </motion.div>

        {/* CARD 4: CATEGORY / AGE RANGE (OVERLAPPING BUBBLES) (3 of 12 columns) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          className="md:col-span-3 bg-white rounded-[28px] p-6 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 flex flex-col justify-between"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">Category share</h3>
            <Compass className="w-4 h-4 text-slate-400" />
          </div>

          {/* Overlapping Visual Bubbles */}
          <div className="relative h-56 flex items-center justify-center my-auto">
            {/* Bubble 1: 46% (Large Purple) */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="absolute left-3 top-8 w-28 h-28 rounded-full bg-gradient-to-tr from-violet-300 to-purple-200 flex flex-col items-center justify-center text-slate-900 shadow-md border-2 border-white z-20 cursor-pointer"
            >
              <span className="text-2xl font-black tabular-nums">46%</span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-700">
                EVA Sandals
              </span>
            </motion.div>

            {/* Bubble 2: 32% (Warm Gold/Amber) */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="absolute right-4 bottom-4 w-24 h-24 rounded-full bg-gradient-to-tr from-amber-300 to-yellow-200 flex flex-col items-center justify-center text-slate-900 shadow-md border-2 border-white z-10 cursor-pointer"
            >
              <span className="text-xl font-black tabular-nums">32%</span>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-700">
                School Shoes
              </span>
            </motion.div>

            {/* Bubble 3: 18% (Cyan/Teal) */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="absolute right-8 top-4 w-18 h-18 rounded-full bg-gradient-to-tr from-cyan-200 to-sky-100 flex flex-col items-center justify-center text-slate-800 shadow-xs border-2 border-white cursor-pointer"
            >
              <span className="text-sm font-extrabold tabular-nums">18%</span>
              <span className="text-[8px] font-bold text-slate-600">Slides</span>
            </motion.div>

            {/* Bubble 4: 4% (Emerald) */}
            <div className="absolute right-2 top-16 w-8 h-8 rounded-full bg-emerald-300 flex items-center justify-center text-[10px] font-bold text-emerald-950 border border-white shadow-xs">
              4%
            </div>
          </div>

          <div className="mt-2 text-center text-[11px] text-slate-400 font-medium">
            Calculated across active distributor dispatches
          </div>
        </motion.div>

        {/* CARD 5: TERRITORY DISTRIBUTION & IMPRESSIONS (5 of 12 columns) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          className="md:col-span-5 bg-white rounded-[28px] p-6 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all duration-300 flex flex-col justify-between"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">Territories</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Dispatched nationwide</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 justify-end">
                <span className="text-2xl font-black text-slate-900 tabular-nums">231,841</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Map Graphic & Territory Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Visual Dot-Matrix Network Map */}
            <div className="h-44 bg-slate-50 border border-slate-200/60 rounded-2xl p-3 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="w-full h-full flex items-center justify-center">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-2 border-dashed border-violet-300/80 animate-spin-slow flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-violet-100/60 flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-violet-600" />
                    </div>
                  </div>
                  {/* Floating Territory Hub Dots */}
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-600 absolute -top-2 left-4 shadow-sm" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 absolute bottom-2 -left-3 shadow-sm" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute top-8 -right-3 shadow-sm" />
                </div>
              </div>
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-2">
                Central Godown Hub (Gujarat)
              </span>
            </div>

            {/* State Rankings List */}
            <div className="space-y-2">
              {[
                { state: 'Gujarat (HQ)', count: '43,987', flag: '🇮🇳' },
                { state: 'Maharashtra', count: '32,648', flag: '🇮🇳' },
                { state: 'Rajasthan', count: '26,563', flag: '🇮🇳' },
                { state: 'Madhya Pradesh', count: '21,514', flag: '🇮🇳' },
                { state: 'Delhi NCR', count: '13,987', flag: '🇮🇳' },
              ].map((t) => (
                <div
                  key={t.state}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{t.flag}</span>
                    <span className="text-xs font-semibold text-slate-800">{t.state}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {t.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">9 Primary Transport Routes</span>
            <button
              onClick={() => navigate('/fieldforce')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              Field Force Coverage →
            </button>
          </div>
        </motion.div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ROW 3: QUICK ACTION CARDS & OPERATIONAL PULSE
      ────────────────────────────────────────────────────────────── */}
      <motion.div
        variants={itemVariants}
        className="bg-white rounded-[28px] p-7 border border-slate-200/70 shadow-[0_4px_24px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(99,102,241,0.3)]">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              Operational Pulse & Rapid Actions
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Live barcode scanning, fast wholesale dispatch, and automated GST billing ready
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate('/procurement')}
            className="h-10 px-5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer border border-slate-200/60"
          >
            Create Inward GRN
          </button>
          <button
            onClick={() => navigate('/sales')}
            className="h-10 px-5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-2"
          >
            <span>Generate Wholesale Invoice</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;
