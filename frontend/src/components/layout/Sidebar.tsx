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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 76 : 256 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className="bg-white/80 backdrop-blur-xl border-r border-slate-200/80 flex flex-col h-screen sticky top-0 select-none shrink-0 z-30 shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
    >
      {/* Brand Header */}
      <div className="h-20 px-5 border-b border-slate-200/60 flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-[0_2px_8px_rgba(99,102,241,0.25)] shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                className="whitespace-nowrap"
              >
                <h1 className="font-bold text-slate-900 text-sm tracking-tight leading-tight">
                  Karishma ERP
                </h1>
                <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  ENTERPRISE SUITE
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-7 h-7 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1">
            {!isCollapsed && (
              <div className="px-3 pb-1 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                {group.group}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center ${
                      isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                    } py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-violet-50 text-violet-700 shadow-[0_1px_4px_rgba(139,92,246,0.1)]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3 truncate">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-violet-600' : 'text-slate-400 group-hover:text-slate-600'
                          }`}
                        />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </div>
                      {!isCollapsed && item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                            isActive
                              ? 'bg-violet-200/60 text-violet-800'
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

      {/* Footer Profile & Logout */}
      <div className="p-3 border-t border-slate-200/60">
        <div
          className={`flex items-center ${
            isCollapsed ? 'justify-center' : 'justify-between'
          } p-2 rounded-2xl hover:bg-slate-100/70 transition-colors`}
        >
          <div
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2.5 truncate cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            {!isCollapsed && (
              <div className="truncate text-left">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {user || 'Administrator'}
                </div>
                <div className="text-[10px] text-slate-400 truncate">Frappe Superuser</div>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </motion.aside>
  );
};
export default Sidebar;
