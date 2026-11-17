import React, { useState } from 'react';
import { Search, Bell, Command, ChevronDown } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = () => {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  return (
    <header className="h-16 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20 bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200/80">
      {/* Left: Search with ⌘K Hint */}
      <div className="relative w-72 sm:w-80">
        <div className="flex items-center gap-2.5 h-10 px-3.5 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-700 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-600 transition-all duration-150">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search inventory, invoices, distributors..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-mono text-[10px] shrink-0 border border-slate-200">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right: Compact Segmented Telemetry + Notifications + Profile */}
      <div className="flex items-center gap-3">
        {/* Single Compact Segmented Telemetry Area with small colored dots */}
        <div className="hidden md:flex items-center h-10 bg-white border border-slate-200 rounded-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-xs text-slate-600 divide-x divide-slate-200">
          {/* Godown Indicator */}
          <div className="flex items-center gap-2 px-3 py-1 font-medium hover:bg-slate-50 cursor-pointer transition-colors duration-150">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
            <span className="text-slate-700">Central Godown</span>
            <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5" />
          </div>

          {/* Hardware Barcode Scanner Status */}
          <div className="flex items-center gap-2 px-3 py-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-slate-600">Scanner Ready</span>
          </div>

          {/* Backend Connectivity Status */}
          <div className="flex items-center gap-2 px-3 py-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-slate-600">Frappe v15 Live</span>
          </div>
        </div>

        {/* Notifications */}
        <button
          className="w-10 h-10 rounded-[10px] bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all duration-150 relative flex items-center justify-center shadow-[0_1px_2px_rgba(0,0,0,0.04)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-1.5 h-1.5 bg-rose-500 rounded-full absolute top-2.5 right-2.5" />
        </button>

        {/* User Profile Button */}
        <button
          onClick={() => setIsProfileOpen(true)}
          className="flex items-center gap-2.5 h-10 px-3 bg-white hover:bg-slate-50 rounded-[10px] border border-slate-200 text-xs font-medium text-slate-700 transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 border border-indigo-100">
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <span className="hidden sm:inline font-semibold text-slate-900 truncate max-w-[120px]">
            {user || 'Administrator'}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </header>
  );
};
