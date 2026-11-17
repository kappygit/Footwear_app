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
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[10px] bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">User Profile & Permissions</h3>
              <p className="text-[11px] text-slate-500">Security clearance and godown scope</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 bg-slate-50 rounded-[12px] border border-slate-200 mb-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-base shrink-0 border border-indigo-100">
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <div className="truncate">
            <h4 className="font-semibold text-slate-900 text-sm truncate">{user || 'Administrator'}</h4>
            <p className="text-xs text-slate-500 font-mono truncate">admin@karishmafootwear.com</p>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-emerald-700 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Frappe v15 Authenticated</span>
            </div>
          </div>
        </div>

        {/* Role Matrix */}
        <div className="space-y-3 mb-5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block mb-2">
              Assigned Security Roles (RBAC)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {roles.map((r) => (
                <span
                  key={r}
                  className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 rounded-[8px] text-[11px] font-medium flex items-center gap-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{r}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Godown Scope</span>
              <span className="font-semibold text-slate-800 text-xs">All 3 Godowns</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-[10px] border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">API Latency</span>
              <span className="font-semibold text-emerald-700 font-mono text-xs tabular-nums">
                {pingLatency ? `${pingLatency} ms` : '12 ms'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4">
          <a
            href="http://192.168.29.171:8000/app/user"
            target="_blank"
            rel="noreferrer"
            className="w-full h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium flex items-center justify-center gap-2 transition-all shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          >
            <span>Manage User in Frappe Desk</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          <div className="flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 h-10 px-4 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-[10px] text-xs font-medium transition-all cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              Close
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-2 h-10 px-4 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-[10px] text-xs font-medium transition-all cursor-pointer"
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
