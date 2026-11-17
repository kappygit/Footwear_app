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
  Layers,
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
  }[];
}

const navGroups: NavGroup[] = [
  {
    group: 'MAIN',
    items: [
      { to: '/', label: 'Overview', icon: LayoutDashboard },
      { to: '/catalog', label: 'Footwear Catalog', icon: Footprints, badge: '500+' },
    ],
  },
  {
    group: 'OPERATIONS',
    items: [
      { to: '/inventory', label: 'Godowns & Live Stock', icon: Warehouse, badge: '3' },
      { to: '/procurement', label: 'Purchasing & GRN', icon: Truck },
      { to: '/sales', label: 'Sales & Invoicing', icon: ReceiptText },
      { to: '/fieldforce', label: 'Field Force & Reps', icon: Briefcase },
    ],
  },
  {
    group: 'FINANCE & CRM',
    items: [
      { to: '/finance', label: 'Finance & Ledger', icon: CreditCard },
      { to: '/crm', label: 'CRM & Lead Pipeline', icon: Users, badge: '13' },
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
    <aside className="w-64 bg-white border-r border-slate-200/90 flex flex-col h-screen sticky top-0 select-none shrink-0 z-30">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[10px] bg-indigo-600 flex items-center justify-center text-white font-bold shadow-xs">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-sm tracking-tight leading-tight">
              Karishma Footwear
            </h1>
            <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
              ERP ENTERPRISE
            </p>
          </div>
        </div>

        <button
          className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors duration-150 cursor-pointer"
          title="Toggle view"
        >
          <PanelLeftClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] uppercase tracking-wider font-semibold text-slate-400">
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
                    `flex items-center justify-between px-3 py-2 rounded-[10px] text-xs font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-indigo-50/80 text-indigo-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-2.5 truncate">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium font-mono ${
                            isActive
                              ? 'bg-indigo-100/80 text-indigo-800'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom User Area */}
      <div className="p-3 border-t border-slate-200/80">
        <div className="flex items-center justify-between p-2 rounded-[10px] hover:bg-slate-50 transition-colors duration-150">
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 truncate cursor-pointer text-left flex-1 min-w-0"
          >
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-semibold text-xs shrink-0 border border-slate-200">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user || 'Administrator'}
              </p>
              <p className="text-[10px] text-slate-400 truncate font-mono">
                Site: mahi.local
              </p>
            </div>
          </button>

          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors duration-150 cursor-pointer ml-1"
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
