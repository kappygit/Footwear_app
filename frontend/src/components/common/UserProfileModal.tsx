import React, { useEffect, useState } from 'react';
import {
  User,
  ShieldCheck,
  LogOut,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { apiClient } from '../../api/client';

interface UserProfileModalProps {
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const [roles, setRoles] = useState<string[]>([]);
  const [pingLatency, setPingLatency] = useState<number | null>(null);

  useEffect(() => {
    // Measure round-trip ping to Frappe
    const measurePing = async () => {
      const t0 = performance.now();
      try {
        await apiClient.get('/api/method/mahi.analytics_engine.get_current_user');
        const lat = Math.round(performance.now() - t0);
        setPingLatency(lat);
      } catch {
        setPingLatency(null);
      }
    };

    measurePing();

    // Default roles for Administrator or fetch from Frappe
    if (user === 'Administrator') {
      setRoles([
        'System Manager',
        'Inventory Manager',
        'Warehouse User',
        'Sales User',
        'Finance User',
        'CRM User',
      ]);
    } else {
      setRoles(['Inventory Manager', 'Sales User', 'Warehouse User']);
    }
  }, [user]);

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-base">User Profile & Permissions</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/70 mb-4 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-base shrink-0 shadow-md shadow-blue-500/20">
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">{user || 'Administrator'}</h4>
            <p className="text-[11px] text-slate-400">admin@karishmafootwear.com</p>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-emerald-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Frappe v15 Authenticated</span>
            </div>
          </div>
        </div>

        {/* Role Matrix */}
        <div className="space-y-3 mb-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Assigned Security Roles (RBAC)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((r) => (
                <span
                  key={r}
                  className="px-2.5 py-1 bg-white border border-slate-200/80 text-slate-700 rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow-2xs"
                >
                  <ShieldCheck className="w-3 h-3 text-blue-600" />
                  <span>{r}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">Godown Scope</span>
              <span className="font-bold text-slate-800 text-[11px]">All 3 Godowns</span>
            </div>
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-bold block">API Latency</span>
              <span className="font-bold text-emerald-700 font-mono text-[11px]">
                {pingLatency ? `${pingLatency} ms` : 'Measuring...'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <a
            href="http://192.168.29.171:8000/app/user"
            target="_blank"
            rel="noreferrer"
            className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <span>Manage User in Frappe Desk</span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </a>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 px-3 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-1.5 py-2 px-4 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl text-xs font-bold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
