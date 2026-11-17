import React, { useEffect, useState } from 'react';
import {
  Users,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Plus,
  PhoneCall,
  X,
  Building2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { useToast } from '../../context/ToastContext';

const DEFAULT_SOURCES = [
  { name: 'WhatsApp', source_name: 'WhatsApp' },
  { name: 'Trade Fair', source_name: 'Trade Fair' },
  { name: 'Direct Visit', source_name: 'Direct Visit' },
  { name: 'Referral', source_name: 'Referral' },
  { name: 'Cold Call', source_name: 'Cold Call' },
];

const DEFAULT_STAGES = [
  { name: 'New Lead', stage_name: 'New Lead', color: 'slate' },
  { name: 'Contacted', stage_name: 'Contacted', color: 'blue' },
  { name: 'Interested', stage_name: 'Interested', color: 'indigo' },
  { name: 'Sample Sent', stage_name: 'Sample Sent', color: 'purple' },
  { name: 'Meeting Done', stage_name: 'Meeting Done', color: 'amber' },
  { name: 'Quotation Sent', stage_name: 'Quotation Sent', color: 'orange' },
  { name: 'Negotiation', stage_name: 'Negotiation', color: 'rose' },
  { name: 'Won', stage_name: 'Won', color: 'emerald' },
  { name: 'Lost', stage_name: 'Lost', color: 'slate' },
];

export const CrmPage: React.FC = () => {
  const { showToast } = useToast();
  const [leads, setLeads] = useState<any[]>([]);
  const [sources, setSources] = useState<any[]>(DEFAULT_SOURCES);
  const [stages, setStages] = useState<any[]>(DEFAULT_STAGES);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // New Lead Form
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [leadSource, setLeadSource] = useState('WhatsApp');
  const [estimatedPairs, setEstimatedPairs] = useState('300');
  const [notes, setNotes] = useState('');

  // Follow-up Form
  const [fuType, setFuType] = useState('Call');
  const [fuSpokeWith, setFuSpokeWith] = useState('');
  const [fuNextDate, setFuNextDate] = useState('');
  const [fuStage, setFuStage] = useState('');
  const [fuNotes, setFuNotes] = useState('');

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const [leadsRes, srcRes, stgRes] = await Promise.allSettled([
        apiClient.get('/api/resource/Footwear Lead?fields=["name","company_name","contact_person","mobile","city","lead_source","stage","estimated_monthly_pairs","next_follow_up_date","reminder_status","converted_distributor","notes"]&limit_page_length=100&order_by=creation desc'),
        apiClient.get('/api/resource/Lead Source?fields=["name","source_name"]&limit_page_length=50'),
        apiClient.get('/api/resource/Lead Stage?fields=["name","stage_name","order_idx","stage_type","color"]&order_by=order_idx asc'),
      ]);

      if (leadsRes.status === 'fulfilled') setLeads(leadsRes.value.data.data || []);
      if (srcRes.status === 'fulfilled' && srcRes.value.data.data?.length > 0) {
        setSources(srcRes.value.data.data);
      }
      if (stgRes.status === 'fulfilled' && stgRes.value.data.data?.length > 0) {
        setStages(stgRes.value.data.data);
      }
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/api/resource/Footwear Lead', {
        company_name: companyName,
        contact_person: contactPerson,
        mobile: mobile,
        city: city,
        lead_source: leadSource,
        stage: 'New Lead',
        estimated_monthly_pairs: parseInt(estimatedPairs, 10) || 0,
        notes: notes,
      });
      showToast(`Lead registered for ${companyName}!`, 'success', 'Lead Added');
      setIsNewLeadOpen(false);
      setCompanyName('');
      setContactPerson('');
      setMobile('');
      setCity('');
      setNotes('');
      fetchLeads();
    } catch (err: any) {
      console.error('Error creating lead:', err);
      showToast(err.userMessage || 'Failed to create lead. Please ensure you are logged in.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenFollowUp = (lead: any) => {
    setSelectedLead(lead);
    setFuSpokeWith(lead.contact_person || '');
    setFuStage(lead.stage || 'Contacted');
    setFuNextDate(lead.next_follow_up_date || '');
    setFuNotes('');
    setIsFollowUpOpen(true);
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    setSubmitting(true);
    try {
      // Append follow-up row and update lead
      const todayDate = new Date().toISOString().split('T')[0];
      await apiClient.put(`/api/resource/Footwear Lead/${selectedLead.name}`, {
        stage: fuStage || selectedLead.stage,
        next_follow_up_date: fuNextDate || selectedLead.next_follow_up_date,
        follow_ups: [
          {
            follow_up_date: todayDate,
            follow_up_type: fuType,
            contact_person: fuSpokeWith,
            next_follow_up_date: fuNextDate,
            notes: fuNotes,
          },
        ],
      });
      showToast('Follow-up activity logged successfully!', 'success', 'Follow-up Saved');
      setIsFollowUpOpen(false);
      fetchLeads();
    } catch (err: any) {
      console.error('Error logging follow-up:', err);
      showToast(err.userMessage || 'Failed to log follow-up.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConvert = async (leadName: string) => {
    if (!window.confirm('Convert this Footwear Lead into a registered Distributor master record?')) return;
    try {
      // Direct call or resource update
      const targetLead = leads.find((l) => l.name === leadName);
      if (targetLead) {
        // Create Distributor record
        const distRes = await apiClient.post('/api/resource/Distributor', {
          distributor_name: targetLead.company_name,
          contact_person: targetLead.contact_person,
          mobile: targetLead.mobile,
          city: targetLead.city,
          credit_days: 60,
          is_active: 1,
        });

        const newDistId = distRes.data.data?.name;
        if (newDistId) {
          await apiClient.put(`/api/resource/Footwear Lead/${leadName}`, {
            converted_distributor: newDistId,
            stage: 'Won',
            reminder_status: 'Completed',
          });
          showToast(`Lead converted to Distributor: ${newDistId}!`, 'success', 'Distributor Converted');
          fetchLeads();
        }
      }
    } catch (err: any) {
      console.error('Conversion error:', err);
      showToast(err.userMessage || 'Error during conversion. Administrator session required.', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            CRM & Lead Pipeline
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Track inquiries across 9 funnel stages, schedule follow-ups, and convert leads to distributors
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNewLeadOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold transition shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Lead</span>
          </button>
          <button
            onClick={fetchLeads}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Pipeline Funnel Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {stages.map((stg) => {
          const count = leads.filter((l) => l.stage === stg.stage_name).length;
          return (
            <div
              key={stg.name}
              className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 shrink-0 flex items-center gap-2 shadow-xs"
            >
              <span className="text-[11px] font-medium text-slate-700">{stg.stage_name}</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                stg.stage_type === 'Won'
                  ? 'bg-emerald-100 text-emerald-800'
                  : stg.stage_type === 'Lost'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-900'
              }`}>
                {count}
              </span>
            </div>
          );
        })}
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            Active Leads ({leads.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Multi-channel inquiries with smart follow-up reminders
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Company / Shop</th>
                <th className="py-3 px-4 font-bold">Contact Person</th>
                <th className="py-3 px-4 font-bold">City</th>
                <th className="py-3 px-4 font-bold">Source</th>
                <th className="py-3 px-4 font-bold">Stage</th>
                <th className="py-3 px-4 font-bold text-right">Est Demand</th>
                <th className="py-3 px-4 font-bold">Next Follow-up</th>
                <th className="py-3 px-4 font-bold text-center">Reminder Status</th>
                <th className="py-3 px-4 font-bold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    Loading CRM leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No leads registered yet. Click &quot;New Lead&quot; to add your first inquiry!
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.name} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {l.company_name}
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {l.name}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 font-medium">
                      {l.contact_person || '—'}
                      <span className="block text-[10px] text-slate-500 font-mono">
                        {l.mobile}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {l.city || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700">
                        {l.lead_source}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                        l.stage === 'Won'
                          ? 'bg-emerald-50 text-emerald-700'
                          : l.stage === 'Lost'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}>
                        {l.stage}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900">
                      {l.estimated_monthly_pairs ? `${l.estimated_monthly_pairs} pairs` : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {l.next_follow_up_date ? (
                        <span className="flex items-center gap-1 font-medium text-slate-700">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {l.next_follow_up_date}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        l.reminder_status === 'Overdue'
                          ? 'bg-rose-100 text-rose-800'
                          : l.reminder_status === 'Due Today'
                          ? 'bg-amber-100 text-amber-800 animate-pulse'
                          : l.reminder_status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}>
                        {l.reminder_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* Log Follow-up Button */}
                        <button
                          onClick={() => handleOpenFollowUp(l)}
                          title="Log Follow-up Interaction"
                          className="p-1 rounded-md text-purple-600 hover:bg-purple-50 transition cursor-pointer"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                        </button>

                        {/* WhatsApp Action */}
                        {l.mobile && (
                          <a
                            href={`https://api.whatsapp.com/send?phone=91${l.mobile.replace(/\D/g, '')}&text=${encodeURIComponent(`Hello ${l.contact_person || l.company_name}, Greetings from Karishma Footwear! We are pleased to share our wholesale catalog.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Chat on WhatsApp"
                            className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Convert Button */}
                        {!l.converted_distributor && l.stage !== 'Won' ? (
                          <button
                            onClick={() => handleConvert(l.name)}
                            title="Convert to Registered Distributor"
                            className="px-2 py-0.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-md text-[10px] transition flex items-center gap-1 cursor-pointer"
                          >
                            <span>Convert</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Converted
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: NEW LEAD */}
      {isNewLeadOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Register New Footwear Lead</h3>
              </div>
              <button
                onClick={() => setIsNewLeadOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Shop / Firm / Company Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Balaji Footwear Emporium"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mukesh Bhai"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9825012345"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    City / Market
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g. Ahmedabad, Surat"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Lead Source
                  </label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none bg-white"
                  >
                    {sources.map((s) => (
                      <option key={s.name} value={s.source_name}>
                        {s.source_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Estimated Monthly Demand (Pairs)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={estimatedPairs}
                  onChange={(e) => setEstimatedPairs(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Initial Notes / Requirements
                </label>
                <textarea
                  rows={2}
                  placeholder="Interested in casual sandal sets of 6..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/50 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewLeadOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LOG FOLLOW-UP */}
      {isFollowUpOpen && selectedLead && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Log Follow-up</h3>
                <p className="text-xs text-slate-500">{selectedLead.company_name}</p>
              </div>
              <button
                onClick={() => setIsFollowUpOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFollowUp} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Channel / Type
                  </label>
                  <select
                    value={fuType}
                    onChange={(e) => setFuType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none bg-white"
                  >
                    <option value="Call">Phone Call</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Meeting / Visit">Store Visit / Meeting</option>
                    <option value="Sample Sent">Sample Sent</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Spoke With
                  </label>
                  <input
                    type="text"
                    value={fuSpokeWith}
                    onChange={(e) => setFuSpokeWith(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Advance Stage To
                  </label>
                  <select
                    value={fuStage}
                    onChange={(e) => setFuStage(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none bg-white"
                  >
                    {stages.map((stg) => (
                      <option key={stg.name} value={stg.stage_name}>
                        {stg.stage_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Next Follow-up Date
                  </label>
                  <input
                    type="date"
                    value={fuNextDate}
                    onChange={(e) => setFuNextDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Discussion Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Discussed wholesale margin, sent sample set..."
                  value={fuNotes}
                  onChange={(e) => setFuNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/50 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFollowUpOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-sm transition disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
