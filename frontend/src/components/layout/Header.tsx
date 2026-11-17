import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface NavPill {
  path: string;
  label: string;
}

const navPills: NavPill[] = [
  { path: '/', label: 'Overview' },
  { path: '/catalog', label: 'Catalog' },
  { path: '/inventory', label: 'Inventory' },
  { path: '/procurement', label: 'Procurement' },
  { path: '/sales', label: 'Sales & Orders' },
  { path: '/finance', label: 'Finance' },
  { path: '/fieldforce', label: 'Field Force' },
  { path: '/reports', label: 'Reports' },
];

export const Header: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Active pill determination
  const currentPath = location.pathname;
  const activePill = navPills.find(
    (pill) => pill.path === currentPath || (pill.path !== '/' && currentPath.startsWith(pill.path))
  )?.path || '/';

  return (
    <header className="h-20 px-6 sm:px-10 flex items-center justify-between sticky top-0 z-30 bg-[#F0F2F6]/90 backdrop-blur-md transition-all duration-200">
      {/* 1. Left: Brand Wordmark (matching Fitonist sleek typography) */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 cursor-pointer group text-left focus:outline-none"
        >
          <span className="text-2xl font-black tracking-tight text-slate-900 font-sans group-hover:text-indigo-600 transition-colors">
            karishma
          </span>
          <span className="w-2 h-2 rounded-full bg-violet-600 mb-1 group-hover:scale-125 transition-transform" />
        </button>
      </div>

      {/* 2. Center: Sleek Segmented Pill Navigation with Framer Motion slide */}
      <nav className="hidden lg:flex items-center bg-white/70 backdrop-blur-md p-1 rounded-full border border-slate-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        {navPills.map((pill) => {
          const isActive = activePill === pill.path;
          return (
            <button
              key={pill.path}
              onClick={() => navigate(pill.path)}
              className="relative px-4 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer focus:outline-none select-none"
            >
              {isActive && (
                <motion.div
                  layoutId="activeHeaderPill"
                  className="absolute inset-0 bg-white rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.08)] border border-slate-200/60"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span
                className={`relative z-10 transition-colors ${
                  isActive ? 'text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {pill.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* 3. Right: Circular Search + Godown Telemetry + User Pill */}
      <div className="flex items-center gap-3">
        {/* Hardware / Live Telemetry Pill */}
        <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 bg-white/80 border border-slate-200/80 rounded-full text-[11px] font-medium text-slate-600 shadow-[0_2px_6px_rgba(0,0,0,0.02)]">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Central Godown</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500 font-mono text-[10px]">Frappe Live</span>
        </div>

        {/* Circular Search Trigger */}
        <div className="relative">
          <AnimatePresence>
            {isSearchExpanded ? (
              <motion.div
                initial={{ opacity: 0, width: 40 }}
                animate={{ opacity: 1, width: 260 }}
                exit={{ opacity: 0, width: 40 }}
                className="flex items-center h-10 bg-white border border-slate-200 rounded-full px-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
              >
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search footwear, SKUs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onBlur={() => !searchQuery && setIsSearchExpanded(false)}
                  className="w-full bg-transparent px-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                />
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsSearchExpanded(true)}
                className="w-10 h-10 rounded-full bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                title="Search (⌘K)"
              >
                <Search className="w-4 h-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Pill (matching Olivia Brooks pill from Fitonist) */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsProfileOpen(true)}
          className="flex items-center gap-3 bg-white border border-slate-200/80 rounded-full py-1 pl-1.5 pr-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-all cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 via-indigo-600 to-amber-500 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white shadow-xs">
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-slate-900 leading-tight">
              {user || 'Administrator'}
            </div>
            <div className="text-[10px] text-slate-400 font-medium leading-none">
              admin@karishma.in
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block ml-0.5" />
        </motion.button>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </header>
  );
};
export default Header;
