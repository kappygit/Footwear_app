import React from 'react';
import { ExternalLink, Users, CreditCard, Warehouse } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const reports = [
    {
      title: 'Distributor Outstanding & Ageing Report',
      description: 'Unpaid wholesale invoices, credit terms, due dates, and 55-day smart reminder statuses.',
      icon: CreditCard,
      color: 'amber',
      url: 'http://192.168.29.171:8000/app/query-report/Distributor%20Outstanding%20&%20Ageing%20Report',
    },
    {
      title: 'Lead Pipeline & Funnel Report',
      description: 'Inquiry progress across 9 pipeline stages, estimated pairs, follow-ups, and conversion tracking.',
      icon: Users,
      color: 'purple',
      url: 'http://192.168.29.171:8000/app/query-report/Lead%20Pipeline%20&%20Funnel%20Report',
    },
    {
      title: 'Godown Stock Balance Report',
      description: 'Multi-warehouse pair counts, purchase price valuation, and minimum stock alerts.',
      icon: Warehouse,
      color: 'blue',
      url: 'http://192.168.29.171:8000/app/query-report/Godown%20Stock%20Balance%20Report',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Business Reports Hub
        </h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          Audited business reports powered by Frappe query engine with Excel / PDF export
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <div
              key={rep.title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4 text-slate-800">
                  <Icon className="w-6 h-6 text-amber-600" />
                </div>
                <h2 className="text-base font-bold text-slate-900 mb-2">
                  {rep.title}
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed mb-6">
                  {rep.description}
                </p>
              </div>

              <a
                href={rep.url}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition"
              >
                <span>Open & Export in Frappe Desk</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
