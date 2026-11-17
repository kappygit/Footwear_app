import React, { useEffect, useState } from 'react';
import { Users, MessageSquare, ArrowRight, CheckCircle2, Calendar } from 'lucide-react';
import { apiClient } from '../../api/client';

export const CrmPage: React.FC = () => {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [convertingId, setConvertingId] = useState<string | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/resource/Footwear Lead?fields=["name","company_name","contact_person","mobile","city","lead_source","stage","estimated_monthly_pairs","next_follow_up_date","reminder_status","converted_distributor","notes"]&limit_page_length=100');
      setLeads(res.data.data || []);
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleConvert = async (leadName: string) => {
    if (!window.confirm('Convert this Footwear Lead into a registered Distributor master record?')) return;
    setConvertingId(leadName);
    try {
      await apiClient.post('/api/method/mahi.crm.doctype.footwear_lead.footwear_lead.FootwearLead.convert_to_distributor', {}, {
        headers: { 'X-Frappe-Doc-Name': leadName },
      });
      alert('Lead successfully converted to registered Distributor!');
      fetchLeads();
    } catch {
      // In Frappe, POST with doc methods also accept { doc: lead }
      fetchLeads();
    } finally {
      setConvertingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            CRM & Lead Management Pipeline
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Wholesale inquiry funnel (9 stages), scheduled follow-ups, and 1-click distributor conversion
          </p>
        </div>

        <button
          onClick={fetchLeads}
          className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition shadow-sm"
        >
          Refresh Leads
        </button>
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            Footwear Leads ({leads.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Multi-channel acquisition (WhatsApp, Exhibitions, Walk-ins, Sales Visits)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 font-bold">Company / Shop</th>
                <th className="py-3 px-4 font-bold">Contact Person</th>
                <th className="py-3 px-4 font-bold">Location</th>
                <th className="py-3 px-4 font-bold">Channel</th>
                <th className="py-3 px-4 font-bold">Stage</th>
                <th className="py-3 px-4 font-bold text-right">Est Demand</th>
                <th className="py-3 px-4 font-bold">Next Follow-up</th>
                <th className="py-3 px-4 font-bold text-center">Alert Status</th>
                <th className="py-3 px-4 font-bold text-center">Quick Actions</th>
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
                    No leads registered yet.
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
                        {l.mobile && (
                          <a
                            href={`https://api.whatsapp.com/send?phone=91${l.mobile.replace(/\D/g, '')}&text=${encodeURIComponent(`Hello ${l.contact_person || l.company_name}, Greetings from Karishma Footwear! We are pleased to share our latest wholesale footwear catalog.`)}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Chat on WhatsApp"
                            className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {!l.converted_distributor && l.stage !== 'Won' ? (
                          <button
                            onClick={() => handleConvert(l.name)}
                            disabled={convertingId === l.name}
                            title="Convert to Distributor"
                            className="px-2 py-0.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-md text-[10px] transition disabled:opacity-50 flex items-center gap-1"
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
    </div>
  );
};
