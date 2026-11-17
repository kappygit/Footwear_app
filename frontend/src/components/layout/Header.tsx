import React, { useState } from 'react';
import { Search, Bell, Warehouse, ScanLine, Circle, Command } from 'lucide-react';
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
    <header className="h-16 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-10 bg-[#F3F4F8]/80 backdrop-blur-md">
      {/* Search Input Bar (matching AgentOS search input) */}
      <div className="relative w-72 sm:w-96">
        <div className="flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200/80 rounded-xl shadow-xs text-xs focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search footwear, invoices, distributors, SKUs..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          <div className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-400 font-mono text-[10px] shrink-0 border border-slate-200/60">
            <Command className="w-2.5 h-2.5" />
            <span>K</span>
          </div>
        </div>
      </div>

      {/* Right User & System Telemetry */}
      <div className="flex items-center gap-3">
        {/* Godown Indicator */}
        <div className="hidden xl:flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200/70 text-xs font-medium text-slate-700 shadow-xs">
          <Warehouse className="w-3.5 h-3.5 text-blue-600" />
          <span>Godown: <b className="text-slate-900 font-semibold">Central Godown</b></span>
        </div>

        {/* Quick Barcode Scanner Status */}
        <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2.5 py-1 rounded-lg text-xs font-medium">
          <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
          <span>Scanner Ready (890...)</span>
        </div>

        {/* Backend Connectivity Status */}
        <div className="hidden md:flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200/60 px-2.5 py-1 rounded-lg text-xs font-medium">
          <Circle className="w-2 h-2 fill-blue-500 text-blue-500 animate-pulse" />
          <span>Frappe Live</span>
        </div>

        {/* Notifications */}
        <button
          className="w-9 h-9 rounded-xl bg-white border border-slate-200/70 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition relative flex items-center justify-center shadow-xs cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 bg-rose-500 rounded-full absolute top-2 right-2 ring-2 ring-white" />
        </button>

        {/* User Profile matching reference top-right avatar and name */}
        <button
          onClick={() => setIsProfileOpen(true)}
          className="flex items-center gap-2.5 p-1 pr-3 bg-white hover:bg-slate-50 rounded-xl border border-slate-200/70 text-xs font-semibold transition cursor-pointer shadow-xs text-left"
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
            {user ? user[0].toUpperCase() : 'I'}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-slate-900 leading-tight">
              {user || 'Imran Hossen'}
            </p>
            <p className="text-[10px] text-slate-400 font-normal leading-tight">
              admin@karishma.com
            </p>
          </div>
        </button>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </header>
  );
};
