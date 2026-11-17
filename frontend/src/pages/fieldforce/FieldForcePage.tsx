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

  const filteredReps = (performance?.representatives || []).filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.employee_code.toLowerCase().includes(repSearch.toLowerCase()) ||
      r.territory.toLowerCase().includes(repSearch.toLowerCase());
    const matchesTerritory =
      selectedTerritoryFilter === 'All' || r.territory === selectedTerritoryFilter;
    return matchesSearch && matchesTerritory;
  });

  const filteredVisits = visits.filter((v) => {
    const matchesOutcome = visitOutcomeFilter === 'All' || v.outcome === visitOutcomeFilter;
    const matchesRep = visitRepFilter === 'All' || v.sales_rep === visitRepFilter;
    return matchesOutcome && matchesRep;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Target Exceeded':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      case 'High Performer':
        return 'bg-blue-50 text-blue-600 border border-blue-100';
      case 'On Track':
        return 'bg-amber-50 text-amber-600 border border-amber-100';
      default:
        return 'bg-rose-50 text-rose-600 border border-rose-100';
    }
  };

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'Order Confirmed':
        return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      case 'Payment Collected':
        return 'bg-cyan-50 text-cyan-600 border border-cyan-100';
      case 'Follow-up Scheduled':
        return 'bg-blue-50 text-blue-600 border border-blue-100';
      case 'Price Under Review':
        return 'bg-amber-50 text-amber-600 border border-amber-100';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6 max-w-[1550px] mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Field Force & Sales Representatives
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
              Active Fleet
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Real-time field performance, target achievement, footwear pair commissions, and daily market logs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadData(false)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition shadow-xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsLogVisitOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span>Log Field Visit</span>
          </button>
          <button
            onClick={() => setIsAddRepOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#18181B] hover:bg-black text-white rounded-xl text-xs font-bold transition shadow-md shadow-black/15 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Executive</span>
          </button>
        </div>
      </div>

      {/* Bento Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Pairs Sold */}
        <div className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Team Pairs Sold</span>
            <Footprints className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {(performance?.summary.total_team_pairs || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">prs</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>Target: {(performance?.summary.total_team_target || 0).toLocaleString()} prs</span>
            <span className="text-blue-600 font-bold">{performance?.summary.team_achievement_pct || 0}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
            <div
              className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(performance?.summary.team_achievement_pct || 0, 100)}%` }}
            />
          </div>
        </div>

        {/* Card 2: Total Commission Accrued */}
        <div className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Accrued Commission</span>
            <Coins className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            ₹{(performance?.summary.total_commission_accrued || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ₹5.00 - ₹6.50 wholesale rate/pair
          </p>
        </div>

        {/* Card 3: Total Field Visits */}
        <div className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Field Visits Logged</span>
            <MapPin className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {(performance?.summary.total_visits_logged || 0).toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600" />
            On-ground client touchpoints
          </p>
        </div>

        {/* Card 4: Top Performer */}
        <div className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Top Performer</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg font-bold text-slate-900 truncate">
            {performance?.summary.top_performer || 'None'}
          </div>
          <p className="text-[11px] text-amber-700 mt-2 flex items-center gap-1 font-semibold">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            Leading sales volume
          </p>
        </div>

        {/* Card 5: Active Field Fleet */}
        <div className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Active Fleet</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {performance?.summary.active_representatives || 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Across key Gujarat & MH routes
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px cursor-pointer ${
            activeTab === 'leaderboard'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          Executive Leaderboard ({performance?.representatives.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('visits')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px cursor-pointer ${
            activeTab === 'visits'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Field Visit Logs ({visits.length})
        </button>
        <button
          onClick={() => setActiveTab('territories')}
          className={`flex items-center gap-2 px-4 py-2.5 border-b-2 transition -mb-px cursor-pointer ${
            activeTab === 'territories'
              ? 'border-blue-600 text-blue-600 font-bold'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          Territory & Route Breakdown
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400 text-xs space-y-2">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <span>Synchronizing sales representatives & field telemetry...</span>
        </div>
      )}

      {/* TAB 1: LEADERBOARD & REPS */}
      {!loading && activeTab === 'leaderboard' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/70 shadow-xs">
            <div className="flex items-center gap-2.5 flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 ml-2" />
              <input
                type="text"
                placeholder="Search executive by name, code or territory..."
                value={repSearch}
                onChange={(e) => setRepSearch(e.target.value)}
                className="bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none w-full"
              />
              {repSearch && (
                <button onClick={() => setRepSearch('')} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 font-medium">Territory:</span>
              <select
                value={selectedTerritoryFilter}
                onChange={(e) => setSelectedTerritoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
              >
                <option value="All">All Territories</option>
                <option value="Saurashtra & Kutch">Saurashtra & Kutch</option>
                <option value="South Gujarat & Surat">South Gujarat & Surat</option>
                <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat</option>
                <option value="Mumbai & Maharashtra">Mumbai & Maharashtra</option>
              </select>
            </div>
          </div>

          {/* Leaderboard Table in Clean Bento White Card */}
          <div className="bg-white border border-slate-200/70 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F8F9FD] border-b border-slate-200/70 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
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
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredReps.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                        No sales executives found matching the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredReps.map((rep) => {
                      const isTop3 = rep.rank <= 3;
                      const rankBadge =
                        rep.rank === 1 ? '🥇' : rep.rank === 2 ? '🥈' : rep.rank === 3 ? '🥉' : `#${rep.rank}`;

                      return (
                        <tr key={rep.id} className="hover:bg-slate-50/70 transition">
                          <td className="py-3 px-4 text-center font-bold text-xs">
                            <span
                              className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                                rep.rank === 1
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200 font-black'
                                  : isTop3
                                  ? 'bg-slate-100 text-slate-800'
                                  : 'text-slate-400'
                              }`}
                            >
                              {rankBadge}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 flex items-center gap-2">
                              {rep.name}
                              <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                                {rep.employee_code}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                              {rep.mobile && (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-400" />
                                  {rep.mobile}
                                </span>
                              )}
                              {rep.email && (
                                <span className="flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-slate-400" />
                                  {rep.email}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {rep.territory}
                            </div>
                          </td>
                          <td className="py-3 px-4 min-w-[180px]">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-bold text-slate-900">
                                {rep.pairs_sold.toLocaleString()} prs
                              </span>
                              <span className="text-slate-400 text-[11px]">
                                / {rep.monthly_target_pairs.toLocaleString()} ({rep.achievement_pct}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                  rep.achievement_pct >= 100
                                    ? 'bg-emerald-500'
                                    : rep.achievement_pct >= 50
                                    ? 'bg-blue-600'
                                    : 'bg-rose-500'
                                }`}
                                style={{ width: `${Math.min(rep.achievement_pct, 100)}%` }}
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold ${getStatusBadge(
                                rep.status
                              )}`}
                            >
                              {rep.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-xs font-mono text-slate-600">
                            ₹{rep.commission_rate.toFixed(2)}/pair
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="font-bold text-emerald-600 text-xs font-mono">
                              ₹{rep.commission_earned.toLocaleString()}
                            </span>
                            <div className="text-[10px] text-slate-400">
                              Rev: ₹{Math.round(rep.revenue).toLocaleString()}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="text-xs font-bold text-slate-900">
                              {rep.visits_count} visits
                            </div>
                            <div className="text-[10px] text-emerald-600 font-medium">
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
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/70 shadow-xs">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs text-slate-400 font-medium">Representative:</span>
              <select
                value={visitRepFilter}
                onChange={(e) => setVisitRepFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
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
                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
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
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Field Visit</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200/70 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F8F9FD] border-b border-slate-200/70 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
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
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredVisits.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                        No field visits recorded matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredVisits.map((v) => (
                      <tr key={v.name} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono text-xs font-bold text-blue-600">
                          {v.name}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 text-xs">{v.sales_rep_name}</div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {v.visit_date}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 text-xs">{v.client_name}</div>
                          {v.city && (
                            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {v.city}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-xs text-slate-800 font-medium">{v.visit_type}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">
                            {v.purpose}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-md text-[10px] font-bold ${getOutcomeBadge(v.outcome)}`}>
                            {v.outcome}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          {v.booked_pairs > 0 ? (
                            <span className="font-bold text-slate-900 text-xs font-mono">
                              +{v.booked_pairs} prs
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {v.collected_amount > 0 ? (
                            <span className="font-bold text-emerald-600 text-xs font-mono">
                              ₹{v.collected_amount.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <p className="text-xs text-slate-500 line-clamp-2" title={v.meeting_notes}>
                            {v.meeting_notes || <span className="italic text-slate-300">No notes</span>}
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
                <div key={t.territory} className="p-4.5 rounded-2xl bg-white border border-slate-200/70 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Region #{idx + 1}
                    </span>
                    <MapPin className="w-4 h-4 text-blue-600" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{t.territory}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-blue-600">{t.pairs.toLocaleString()}</span>
                    <span className="text-xs text-slate-400">pairs sold</span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>Market Contribution</span>
                      <span className="font-semibold text-slate-800">{share}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full"
                        style={{ width: `${Math.min(share, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: ADD SALES REPRESENTATIVE */}
      {isAddRepOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Add New Sales Executive</h3>
              </div>
              <button
                onClick={() => setIsAddRepOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRepSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ketan Shah"
                    value={newRepName}
                    onChange={(e) => setNewRepName(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Employee Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 005"
                    value={newRepCode}
                    onChange={(e) => setNewRepCode(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="+91 98250 XXXXX"
                    value={newRepMobile}
                    onChange={(e) => setNewRepMobile(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@karishma.com"
                    value={newRepEmail}
                    onChange={(e) => setNewRepEmail(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Assigned Territory / Region
                </label>
                <select
                  value={newRepTerritory}
                  onChange={(e) => setNewRepTerritory(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                >
                  <option value="Saurashtra & Kutch">Saurashtra & Kutch (Rajkot, Morbi, Jamnagar)</option>
                  <option value="South Gujarat & Surat">South Gujarat & Surat (Surat, Navsari, Vapi)</option>
                  <option value="Ahmedabad & Central Gujarat">Ahmedabad & Central Gujarat</option>
                  <option value="Mumbai & Maharashtra">Mumbai & Maharashtra</option>
                  <option value="North Gujarat">North Gujarat</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Monthly Target (Pairs)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="100"
                    placeholder="5000"
                    value={newRepTarget}
                    onChange={(e) => setNewRepTarget(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Commission Rate (₹/Pair)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    placeholder="5.00"
                    value={newRepRate}
                    onChange={(e) => setNewRepRate(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRepOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#18181B] hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">Record Daily Field Visit</h3>
              </div>
              <button
                onClick={() => setIsLogVisitOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogVisitSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Sales Representative *
                  </label>
                  <select
                    required
                    value={visitRep}
                    onChange={(e) => setVisitRep(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    {performance?.representatives.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.employee_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Visit Type
                  </label>
                  <select
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    <option value="Existing Distributor">Existing Distributor</option>
                    <option value="Prospective Lead / Shop Visit">Prospective Lead / Shop Visit</option>
                    <option value="Payment Collection Drive">Payment Collection Drive</option>
                    <option value="Sample Display & Catalog Demo">Sample Display & Catalog Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    City / Town
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Rajkot, Surat"
                    value={visitCity}
                    onChange={(e) => setVisitCity(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Client / Shop / Distributor Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Footwear Traders"
                  value={visitClient}
                  onChange={(e) => setVisitClient(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Purpose
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. New Order Booking"
                    value={visitPurpose}
                    onChange={(e) => setVisitPurpose(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Meeting Outcome
                  </label>
                  <select
                    value={visitOutcome}
                    onChange={(e) => setVisitOutcome(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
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
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Booked Pairs
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={visitBookedPairs}
                    onChange={(e) => setVisitBookedPairs(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    Collected Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="0"
                    value={visitCollectedAmount}
                    onChange={(e) => setVisitCollectedAmount(e.target.value)}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  Meeting Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Record distributor feedback, sample preferences..."
                  value={visitNotes}
                  onChange={(e) => setVisitNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLogVisitOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#18181B] hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer"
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
