import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Footprints,
  Warehouse,
  Truck,
  ReceiptText,
  CreditCard,
  Users,
  Briefcase,
  BarChart3,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

const navItems = [
  { to: '/', label: 'Executive Dashboard', icon: LayoutDashboard },
  { to: '/catalog', label: 'Footwear Catalog & SKUs', icon: Footprints },
  { to: '/inventory', label: 'Godowns & Live Stock', icon: Warehouse },
  { to: '/procurement', label: 'Purchasing & GRN Inward', icon: Truck },
  { to: '/sales', label: 'Sales & Invoicing', icon: ReceiptText },
  { to: '/finance', label: 'Finance & Outstanding', icon: CreditCard },
  { to: '/crm', label: 'CRM & Lead Pipeline', icon: Users },
  { to: '/fieldforce', label: 'Field Force & Reps', icon: Briefcase },
  { to: '/reports', label: 'Reports Hub', icon: BarChart3 },
];

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col h-screen sticky top-0 shadow-xl select-none shrink-0">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-amber-500/20">
          <Footprints className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-white text-base tracking-tight leading-tight">
            Karishma Footwear
          </h1>
          <p className="text-xs text-amber-400/90 font-medium tracking-wide">
            Wholesale ERP v1.0
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] uppercase tracking-wider font-bold text-slate-400">
          Modules & Operations
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 truncate hover:opacity-80 transition cursor-pointer text-left"
          >
            <div className="w-8 h-8 rounded-full bg-slate-800 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0 border border-slate-700">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate">
                {user || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                Frappe Session Active
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </aside>
  );
};
