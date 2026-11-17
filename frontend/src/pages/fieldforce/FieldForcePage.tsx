import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Users,
  Coins,
  MapPin,
  Calendar,
  Plus,
  Search,
  CheckCircle2,
  TrendingUp,
  Phone,
  Mail,
  X,
  RefreshCw,
  Sparkles,
  Footprints,
  Award,
} from 'lucide-react';
import { fieldForceApi } from '../../api/fieldforce';
import type {
  SalesVisit,
  SalesRepPerformance,
  NewSalesRepPayload,
  NewSalesVisitPayload,
} from '../../api/fieldforce';
import { useToast } from '../../context/ToastContext';

export const FieldForcePage: React.FC = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'visits' | 'territories'>('leaderboard');

  // Performance data & visits
  const [performance, setPerformance] = useState<SalesRepPerformance | null>(null);
  const [visits, setVisits] = useState<SalesVisit[]>([]);

  // Filters
  const [repSearch, setRepSearch] = useState('');
  const [selectedTerritoryFilter, setSelectedTerritoryFilter] = useState('All');
  const [visitOutcomeFilter, setVisitOutcomeFilter] = useState('All');
  const [visitRepFilter, setVisitRepFilter] = useState('All');

  // Modals
  const [isAddRepOpen, setIsAddRepOpen] = useState(false);
  const [isLogVisitOpen, setIsLogVisitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Rep Form
  const [newRepName, setNewRepName] = useState('');
  const [newRepCode, setNewRepCode] = useState('');
  const [newRepMobile, setNewRepMobile] = useState('');
  const [newRepEmail, setNewRepEmail] = useState('');
  const [newRepTerritory, setNewRepTerritory] = useState('Ahmedabad & Central Gujarat');
  const [newRepTarget, setNewRepTarget] = useState('5000');
  const [newRepRate, setNewRepRate] = useState('5.0');

  // New Visit Form
  const [visitRep, setVisitRep] = useState('');
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [visitType, setVisitType] = useState('Existing Distributor');
  const [visitClient, setVisitClient] = useState('');
  const [visitCity, setVisitCity] = useState('');
  const [visitPurpose, setVisitPurpose] = useState('Catalog Demo & Order Booking');
  const [visitOutcome, setVisitOutcome] = useState('Order Confirmed');
  const [visitBookedPairs, setVisitBookedPairs] = useState('0');
  const [visitCollectedAmount, setVisitCollectedAmount] = useState('0');
  const [visitNotes, setVisitNotes] = useState('');

  const loadData = async (showLoadingIndicator = true) => {
    if (showLoadingIndicator) setLoading(true);
    else setRefreshing(true);

    try {
      const [perfRes, visitsRes] = await Promise.all([
        fieldForceApi.getPerformance(),
        fieldForceApi.getVisits(),
      ]);
      setPerformance(perfRes);
      setVisits(visitsRes);

      // Default rep for visit form if available
      if (perfRes.representatives.length > 0 && !visitRep) {
        setVisitRep(perfRes.representatives[0].id);
      }
    } catch (err: any) {
      showToast(err.userMessage || 'Failed to load field force data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddRepSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRepName.trim()) {
      showToast('Representative Name is required', 'error');
      return;
    }
    if (!newRepMobile.trim()) {
      showToast('Mobile number is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload: NewSalesRepPayload = {
        sales_rep_name: newRepName.trim(),
        employee_code: newRepCode.trim() || undefined,
        mobile: newRepMobile.trim(),
        email: newRepEmail.trim() || undefined,
        territory: newRepTerritory,
        monthly_target_pairs: parseInt(newRepTarget, 10) || 5000,
        commission_rate_per_pair: parseFloat(newRepRate) || 5.0,
      };

      await fieldForceApi.createSalesRep(payload);
      showToast(`Sales Executive "${newRepName}" registered successfully!`, 'success');
      setIsAddRepOpen(false);

      // Reset form
      setNewRepName('');
      setNewRepCode('');
      setNewRepMobile('');
      setNewRepEmail('');
      setNewRepTarget('5000');
      setNewRepRate('5.0');

      loadData(false);
    } catch (err: any) {
      showToast(err.userMessage || 'Failed to register sales representative', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitRep) {
      showToast('Please select a Sales Representative', 'error');
      return;
    }
    if (!visitClient.trim()) {
      showToast('Client / Distributor Name is required', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload: NewSalesVisitPayload = {
        sales_rep: visitRep,
        visit_date: visitDate,
        visit_type: visitType,
        client_name: visitClient.trim(),
        city: visitCity.trim(),
        purpose: visitPurpose,
        outcome: visitOutcome,
        booked_pairs: parseInt(visitBookedPairs, 10) || 0,
        collected_amount: parseFloat(visitCollectedAmount) || 0,
        meeting_notes: visitNotes.trim(),
      };

      await fieldForceApi.createSalesVisit(payload);
      showToast(`Field visit for "${visitClient}" logged successfully!`, 'success');
      setIsLogVisitOpen(false);

      // Reset visit form
      setVisitClient('');
      setVisitCity('');
      setVisitBookedPairs('0');
      setVisitCollectedAmount('0');
      setVisitNotes('');

      loadData(false);
    } catch (err: any) {
      showToast(err.userMessage || 'Failed to record visit log', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered reps
  const filteredReps = (performance?.representatives || []).filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.employee_code.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.territory.toLowerCase().includes(repSearch.toLowerCase());
    const matchesTerritory =
      selectedTerritoryFilter === 'All' || r.territory === selectedTerritoryFilter;
    return matchesSearch && matchesTerritory;
  });

  // Filtered visits
  const filteredVisits = visits.filter((v) => {
    const matchesOutcome = visitOutcomeFilter === 'All' || v.outcome === visitOutcomeFilter;
    const matchesRep = visitRepFilter === 'All' || v.sales_rep === visitRepFilter;
    return matchesOutcome && matchesRep;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Target Exceeded':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'High Performer':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'On Track':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'Order Confirmed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'Payment Collected':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'Follow-up Scheduled':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Price Under Review':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Field Force & Sales Representatives
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Milestone 2 Active
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Real-time field performance, target achievement, footwear pair commissions, and daily market logs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadData(false)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-medium border border-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsLogVisitOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 text-amber-400 hover:bg-slate-700 text-xs font-semibold border border-amber-500/30 transition shadow-sm"
          >
            <MapPin className="w-3.5 h-3.5" />
            Log Field Visit
          </button>
          <button
            onClick={() => setIsAddRepOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition shadow-md shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            Add Sales Executive
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Pairs Sold */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Team Pairs Sold</span>
            <Footprints className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {(performance?.summary.total_team_pairs || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">prs</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Target: {(performance?.summary.total_team_target || 0).toLocaleString()} prs</span>
            <span className="text-amber-400 font-semibold">{performance?.summary.team_achievement_pct || 0}%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(performance?.summary.team_achievement_pct || 0, 100)}%` }}
            />
          </div>
        </div>

        {/* Card 2: Total Commission Accrued */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Accrued Commission</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            ₹{(performance?.summary.total_commission_accrued || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            ₹5.00 - ₹6.50 wholesale rate/pair
          </p>
        </div>

        {/* Card 3: Total Field Visits */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Field Visits Logged</span>
            <MapPin className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {(performance?.summary.total_visits_logged || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-blue-400" />
            On-ground client touchpoints
          </p>
        </div>

        {/* Card 4: Top Performer */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Top Performer</span>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-lg font-bold text-white truncate">
            {performance?.summary.top_performer || 'None'}
          </div>
          <p className="text-[11px] text-amber-400/90 mt-2 flex items-center gap-1 font-medium">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            Leading sales volume
          </p>
        </div>

        {/* Card 5: Active Field Fleet */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Active Executives</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {performance?.summary.active_representatives || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Across key Gujarat & MH routes
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800 text-sm font-medium">
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px ${
            activeTab === 'leaderboard'
              ? 'border-amber-500 text-amber-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Trophy className="w-4 h-4" />
          Executive Leaderboard & Team ({performance?.representatives.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('visits')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px ${
            activeTab === 'visits'
              ? 'border-amber-500 text-amber-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Daily Field Visit Logs ({visits.length})
        </button>
        <button
          onClick={() => setActiveTab('territories')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px ${
            activeTab === 'territories'
              ? 'border-amber-500 text-amber-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MapPin className="w-4 h-4" />
          Territory & Route Breakdown
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400 text-sm space-y-3">
          <RefreshCw className="w-7 h-7 animate-spin text-amber-500" />
          <span>Synchronizing sales representatives & field telemetry...</span>
        </div>
      )}

      {/* TAB 1: LEADERBOARD & REPS */}
      {!loading && activeTab === 'leaderboard' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2.5 flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 ml-2" />
              <input
                type="text"
                placeholder="Search executive by name, code or territory..."
                value={repSearch}
                onChange={(e) => setRepSearch(e.target.value)}
                className="bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none w-full"
              />
              {repSearch && (
                <button onClick={() => setRepSearch('')} className="text-slate-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 font-medium">Territory:</span>
              <select
                value={selectedTerritoryFilter}
                onChange={(e) => setSelectedTerritoryFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="All">All Territories</option>
                <option value="Saurashtra & Kutch">Saurashtra & Kutch</option>
                <option value="South Gujarat & Surat">South Gujarat & Surat</option>
                <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat</option>
                <option value="Mumbai & Maharashtra">Mumbai & Maharashtra</option>
              </select>
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    <th className="py-3.5 px-4 w-12 text-center">Rank</th>
                    <th className="py-3.5 px-4">Sales Executive</th>
                    <th className="py-3.5 px-4">Territory</th>
                    <th className="py-3.5 px-4">Target vs Achieved</th>
                    <th className="py-3.5 px-4">Performance Tier</th>
                    <th className="py-3.5 px-4 text-right">Commission Rate</th>
                    <th className="py-3.5 px-4 text-right">Accrued Commission</th>
                    <th className="py-3.5 px-4 text-center">Field Visits</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredReps.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500 text-sm">
                        No sales executives found matching the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredReps.map((rep) => {
                      const isTop3 = rep.rank <= 3;
                      const rankBadge =
                        rep.rank === 1 ? '🥇' : rep.rank === 2 ? '🥈' : rep.rank === 3 ? '🥉' : `#${rep.rank}`;

                      return (
                        <tr key={rep.id} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-4 text-center font-bold text-sm">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                                rep.rank === 1
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                  : isTop3
                                  ? 'bg-slate-800 text-slate-200'
                                  : 'text-slate-500'
                              }`}
                            >
                              {rankBadge}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-white flex items-center gap-2">
                              {rep.name}
                              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                                {rep.employee_code}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                              {rep.mobile && (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-500" />
                                  {rep.mobile}
                                </span>
                              )}
                              {rep.email && (
                                <span className="flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-slate-500" />
                                  {rep.email}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-amber-400/80" />
                              {rep.territory}
                            </div>
                          </td>
                          <td className="py-3 px-4 min-w-[200px]">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-semibold text-white">
                                {rep.pairs_sold.toLocaleString()} prs
                              </span>
                              <span className="text-slate-400 text-[11px]">
                                / {rep.monthly_target_pairs.toLocaleString()} ({rep.achievement_pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${
                                  rep.achievement_pct >= 100
                                    ? 'bg-emerald-500'
                                    : rep.achievement_pct >= 50
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${Math.min(rep.achievement_pct, 100)}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
                                rep.status
                              )}`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              {rep.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-xs font-mono text-slate-300">
                            ₹{rep.commission_rate.toFixed(2)}/pair
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-bold text-emerald-400 text-sm font-mono">
                              ₹{rep.commission_earned.toLocaleString()}
                            </span>
                            <div className="text-[10px] text-slate-500">
                              Rev: ₹{Math.round(rep.revenue).toLocaleString()}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="text-xs font-semibold text-white">
                              {rep.visits_count} visits
                            </div>
                            <div className="text-[10px] text-emerald-400">
                              {rep.orders_confirmed} booked
                            </div>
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
      )}

      {/* TAB 2: FIELD VISIT LOGS */}
      {!loading && activeTab === 'visits' && (
        <div className="space-y-4">
          {/* Visit Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-400 font-medium">Representative:</span>
              <select
                value={visitRepFilter}
                onChange={(e) => setVisitRepFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="All">All Representatives</option>
                {performance?.representatives.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.employee_code})
                  </option>
                ))}
              </select>

              <span className="text-xs text-slate-400 font-medium ml-2">Outcome:</span>
              <select
                value={visitOutcomeFilter}
                onChange={(e) => setVisitOutcomeFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="All">All Outcomes</option>
                <option value="Order Confirmed">Order Confirmed</option>
                <option value="Payment Collected">Payment Collected</option>
                <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                <option value="Price Under Review">Price Under Review</option>
                <option value="Closed / No Requirement">Closed / No Requirement</option>
              </select>
            </div>

            <button
              onClick={() => setIsLogVisitOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Field Visit
            </button>
          </div>

          {/* Visits Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-950/60 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    <th className="py-3.5 px-4 w-28">Visit ID</th>
                    <th className="py-3.5 px-4">Date & Executive</th>
                    <th className="py-3.5 px-4">Client / Outlet & City</th>
                    <th className="py-3.5 px-4">Visit Type & Purpose</th>
                    <th className="py-3.5 px-4">Outcome</th>
                    <th className="py-3.5 px-4 text-right">Booked Pairs</th>
                    <th className="py-3.5 px-4 text-right">Collected Amount</th>
                    <th className="py-3.5 px-4">Meeting Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredVisits.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500 text-sm">
                        No field visits recorded matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredVisits.map((v) => (
                      <tr key={v.name} className="hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4 font-mono text-xs font-bold text-amber-400">
                          {v.name}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white text-xs">{v.sales_rep_name}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            {v.visit_date}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-200 text-xs">{v.client_name}</div>
                          {v.city && (
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              {v.city}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-slate-300 font-medium">{v.visit_type}</div>
                          <div className="text-[11px] text-slate-500 truncate max-w-xs">
                            {v.purpose}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getOutcomeBadge(
                              v.outcome
                            )}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {v.outcome}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {v.booked_pairs > 0 ? (
                            <span className="font-bold text-white text-xs font-mono">
                              +{v.booked_pairs} prs
                            </span>
                          ) : (
                            <span className="text-slate-600 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {v.collected_amount > 0 ? (
                            <span className="font-bold text-emerald-400 text-xs font-mono">
                              ₹{v.collected_amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-slate-600 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="text-xs text-slate-400 line-clamp-2" title={v.meeting_notes}>
                            {v.meeting_notes || <span className="italic text-slate-600">No notes</span>}
                          </p>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TERRITORY & ROUTE BREAKDOWN */}
      {!loading && activeTab === 'territories' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {performance?.territories.map((t, idx) => {
              const totalPairs = performance.summary.total_team_pairs || 1;
              const share = Math.round((t.pairs / totalPairs) * 100);

              return (
                <div key={t.territory} className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Region #{idx + 1}
                    </span>
                    <MapPin className="w-4 h-4 text-amber-400" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-1">{t.territory}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-amber-400">{t.pairs.toLocaleString()}</span>
                    <span className="text-xs text-slate-400">pairs sold</span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Market Contribution</span>
                      <span className="font-semibold text-white">{share}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-1.5 rounded-full"
                        style={{ width: `${Math.min(share, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-1">Route Assignment & Commission Architecture</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Sales Representatives are assigned specific primary territories across Saurashtra, Central Gujarat, South Gujarat, and Maharashtra. Invoices automatically link the representative, calculate the commission per pair rate, and reflect in real-time on this executive leaderboard.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD SALES REPRESENTATIVE */}
      {isAddRepOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-white text-base">Add New Sales Executive</h3>
              </div>
              <button
                onClick={() => setIsAddRepOpen(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRepSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ketan Shah"
                    value={newRepName}
                    onChange={(e) => setNewRepName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Employee Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 005 (or auto)"
                    value={newRepCode}
                    onChange={(e) => setNewRepCode(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98250 XXXXX"
                    value={newRepMobile}
                    onChange={(e) => setNewRepMobile(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@karishma.com"
                    value={newRepEmail}
                    onChange={(e) => setNewRepEmail(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Assigned Territory / Region
                </label>
                <select
                  value={newRepTerritory}
                  onChange={(e) => setNewRepTerritory(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="Saurashtra & Kutch">Saurashtra & Kutch (Rajkot, Morbi, Jamnagar, Bhuj)</option>
                  <option value="South Gujarat & Surat">South Gujarat & Surat (Surat, Navsari, Valsad, Vapi)</option>
                  <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat (Ahmedabad, Vadodara, Anand)</option>
                  <option value="Mumbai & Maharashtra">Mumbai & Maharashtra (Mumbai, Thane, Pune)</option>
                  <option value="North Gujarat">North Gujarat (Mehsana, Palanpur, Himatnagar)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Monthly Target (Pairs)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    placeholder="5000"
                    value={newRepTarget}
                    onChange={(e) => setNewRepTarget(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Commission Rate (₹/Pair)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    placeholder="5.00"
                    value={newRepRate}
                    onChange={(e) => setNewRepRate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddRepOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center gap-1.5"
                >
                  {submitting ? 'Registering...' : 'Register Representative'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LOG FIELD VISIT */}
      {isLogVisitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-white text-base">Record Daily Field Visit</h3>
              </div>
              <button
                onClick={() => setIsLogVisitOpen(false)}
                className="text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogVisitSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Sales Representative *
                  </label>
                  <select
                    required
                    value={visitRep}
                    onChange={(e) => setVisitRep(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    {performance?.representatives.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.employee_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Visit Type
                  </label>
                  <select
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="Existing Distributor">Existing Distributor</option>
                    <option value="Prospective Lead / Shop Visit">Prospective Lead / Shop Visit</option>
                    <option value="Payment Collection Drive">Payment Collection Drive</option>
                    <option value="Sample Display & Catalog Demo">Sample Display & Catalog Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    City / Town
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajkot, Surat, Vapi"
                    value={visitCity}
                    onChange={(e) => setVisitCity(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Client / Shop / Distributor Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Footwear Traders"
                  value={visitClient}
                  onChange={(e) => setVisitClient(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Purpose
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New Order Booking"
                    value={visitPurpose}
                    onChange={(e) => setVisitPurpose(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Meeting Outcome
                  </label>
                  <select
                    value={visitOutcome}
                    onChange={(e) => setVisitOutcome(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="Order Confirmed">Order Confirmed</option>
                    <option value="Payment Collected">Payment Collected</option>
                    <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                    <option value="Price Under Review">Price Under Review</option>
                    <option value="Closed / No Requirement">Closed / No Requirement</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Booked Pairs (If Any)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={visitBookedPairs}
                    onChange={(e) => setVisitBookedPairs(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Collected Amount (₹ If Any)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="0"
                    value={visitCollectedAmount}
                    onChange={(e) => setVisitCollectedAmount(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Meeting Notes & Next Steps
                </label>
                <textarea
                  rows={3}
                  placeholder="Record distributor feedback, sample preferences, delivery timeline expectations..."
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsLogVisitOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition flex items-center gap-1.5"
                >
                  {submitting ? 'Recording...' : 'Save Field Visit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldForcePage;
