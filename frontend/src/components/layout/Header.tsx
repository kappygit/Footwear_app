import React, { useState } from 'react';
import { Warehouse, ScanLine, Bell, Circle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Executive Overview',
  subtitle = 'Real-time multi-godown stock, billing & lead metrics',
}) => {
  const { user } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-lg font-bold text-slate-800 tracking-tight leading-tight">
          {title}
        </h2>
        <p className="text-xs text-slate-500 font-medium">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Godown Indicator */}
        <div className="hidden lg:flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 transition cursor-pointer">
          <Warehouse className="w-4 h-4 text-amber-600" />
          <span>Godown: <b className="text-slate-900 font-semibold">All Warehouses (Central, North, South)</b></span>
        </div>

        {/* Quick Barcode Scanner Status */}
        <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-2.5 py-1 rounded-md text-xs font-medium">
          <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
          <span>Scanner Ready (890...)</span>
        </div>

        {/* Backend Connectivity Status */}
        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200/80 px-2.5 py-1 rounded-md text-xs font-medium">
          <Circle className="w-2 h-2 fill-blue-500 text-blue-500 animate-pulse" />
          <span>Frappe v15 Live</span>
        </div>

        {/* Notifications */}
        <button
          className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition relative cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 bg-rose-500 rounded-full absolute top-1.5 right-1.5" />
        </button>

        {/* User Profile Button */}
        <button
          onClick={() => setIsProfileOpen(true)}
          className="flex items-center gap-2 pl-2 pr-3 py-1 bg-slate-900 text-white hover:bg-slate-800 rounded-xl text-xs font-semibold transition cursor-pointer shadow-sm"
        >
          <div className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-[11px]">
            {user ? user[0].toUpperCase() : 'A'}
          </div>
          <span className="truncate max-w-[100px]">{user || 'Admin'}</span>
        </button>
      </div>

      {isProfileOpen && <UserProfileModal onClose={() => setIsProfileOpen(false)} />}
    </header>
  );
};
