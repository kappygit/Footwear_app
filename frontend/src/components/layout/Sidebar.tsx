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
  BarChart3,
  Briefcase,
  LogOut,
  Sparkles,
  PanelLeftClose,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface NavGroup {
  group: string;
  items: {
    to: string;
    label: string;
    icon: any;
    badge?: string;
    badgeColor?: string;
  }[];
}

const navGroups: NavGroup[] = [
  {
    group: 'MAIN',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/catalog', label: 'Footwear Catalog', icon: Footprints, badge: '500+' },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      { to: '/inventory', label: 'Godowns & Live Stock', icon: Warehouse, badge: '3' },
      { to: '/procurement', label: 'Purchasing & GRN', icon: Truck },
      { to: '/sales', label: 'Sales & Invoicing', icon: ReceiptText, badge: 'New', badgeColor: 'bg-blue-50 text-blue-600 border border-blue-100' },
      { to: '/fieldforce', label: 'Field Force & Reps', icon: Briefcase },
    ],
  },
  {
    group: 'COMMERCE & CRM',
    items: [
      { to: '/finance', label: 'Finance & Ledger', icon: CreditCard },
      { to: '/crm', label: 'CRM & Lead Funnel', icon: Users, badge: '13', badgeColor: 'bg-sky-50 text-sky-600 border border-sky-100' },
      { to: '/reports', label: 'Reports Hub', icon: BarChart3 },
    ],
  },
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
    <aside className="w-64 bg-[#F8F9FD] border-r border-slate-200/70 flex flex-col h-screen sticky top-0 shadow-xs select-none shrink-0 z-20">
      {/* Brand Header */}
      <div className="p-4.5 border-b border-slate-200/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black shadow-md shadow-blue-500/25">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-slate-900 text-sm tracking-tight leading-tight">
                Karishma ERP
              </h1>
            </div>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
              ENTERPRISE PLATFORM
            </p>
          </div>
        </div>

        <button
          className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 flex items-center justify-center transition cursor-pointer"
          title="Sidebar view"
        >
          <PanelLeftClose className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            <div className="px-3 pb-1 text-[10px] uppercase tracking-widest font-bold text-slate-400">
              {group.group}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-white text-slate-900 font-bold shadow-xs border border-slate-200/70'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                              item.badgeColor || 'bg-slate-200/70 text-slate-600'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        )}
                      </div>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer matching AgentOS profile footer */}
      <div className="p-3 border-t border-slate-200/70 bg-white/70">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/60 shadow-xs">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 truncate hover:opacity-85 transition cursor-pointer text-left flex-1 min-w-0"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                admin@karishmafootwear.com
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer ml-1"
            title="Sign Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </aside>
  );
};
