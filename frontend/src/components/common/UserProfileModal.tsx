import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Shield,
  Check,
  LogOut,
  X,
  ExternalLink,
  Warehouse,
  Server,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

interface UserProfileModalProps {
  onClose: () => void;
}

interface RoleItem {
  name: string;
  scope: string;
}

const ALL_ROLES: RoleItem[] = [
  { name: 'System Manager', scope: 'Full administrative & DocType control' },
  { name: 'Inventory Manager', scope: 'Stock inward/outward & godown transfers' },
  { name: 'Warehouse User', scope: 'Barcode scanner & dispatch logging' },
  { name: 'Sales User', scope: 'Wholesale tax invoices & quotations' },
  { name: 'Finance User', scope: 'Payment receipts & distributor ledgers' },
  { name: 'CRM User', scope: 'Distributor onboarding & lead pipeline' },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ onClose }) => {
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs cursor-pointer"
      />

      {/* Enterprise Dialog Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200 z-10 my-auto text-slate-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center border border-slate-200 shrink-0">
              <Shield className="w-4 h-4 text-slate-700" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Security Clearance & Roles</h3>
              <p className="text-xs text-slate-500">RBAC role matrix and godown access</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Details */}
        <div className="py-4 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Logged in as</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900">{user || 'Administrator'}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                admin@karishmafootwear.com
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-slate-400" />
              Instance Environment
            </span>
            <div className="flex items-center gap-1.5 text-slate-700 font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>mahi.local (Frappe v15.x Production)</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium flex items-center gap-1.5">
              <Warehouse className="w-3.5 h-3.5 text-slate-400" />
              Assigned Godown Scope
            </span>
            <span className="font-semibold text-slate-900">
              All 3 Godowns (Central, West Hub, South Godown)
            </span>
          </div>
        </div>

        {/* Roles List */}
        <div className="py-4 border-b border-slate-100">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Assigned Security Roles
            </span>
            <span className="text-[11px] text-slate-400">6 of 6 Active</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ALL_ROLES.map((role) => (
              <div
                key={role.name}
                className="p-2.5 rounded-lg border border-slate-200/80 bg-slate-50/60 flex items-start gap-2 text-left"
              >
                <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                    {role.name}
                  </div>
                  <div className="text-[10px] text-slate-500 leading-tight truncate mt-0.5">
                    {role.scope}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex items-center justify-between gap-3">
          <a
            href="http://192.168.29.171:8000/app/user"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <span>Frappe Desk User Settings</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="h-9 px-3.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={logout}
              className="h-9 px-3.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-medium text-rose-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default UserProfileModal;
