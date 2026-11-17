import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Command,
  ChevronDown,
  Shield,
  ExternalLink,
  LogOut,
  Warehouse,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';
import { UserProfileModal } from '../common/UserProfileModal';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = () => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isClearanceModalOpen, setIsClearanceModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    await logout();
  };

  return (
    <header className="h-16 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200/80">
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

      {/* Right: Segmented Telemetry + Notifications + Profile Popover */}
      <div className="flex items-center gap-3">
        {/* Single Compact Segmented Telemetry Area */}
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

        {/* User Profile Button & Anchored Dropdown Popover */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`flex items-center gap-2.5 h-10 px-3 rounded-[10px] border text-xs font-medium transition-all duration-150 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              isDropdownOpen
                ? 'bg-slate-50 border-slate-300 text-slate-900'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
              {user ? user[0].toUpperCase() : 'A'}
            </div>
            <span className="hidden sm:inline font-semibold text-slate-900 truncate max-w-[120px]">
              {user || 'Administrator'}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Clean Anchored Dropdown Menu (Linear / Stripe style) */}
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.12, ease: 'easeOut' }}
                className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden divide-y divide-slate-100 text-left"
              >
                {/* User Identity Header */}
                <div className="p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {user ? user[0].toUpperCase() : 'A'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs text-slate-900 truncate">
                        {user || 'Administrator'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        admin@karishmafootwear.com
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-emerald-700 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Frappe v15 Authenticated</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scope & Context */}
                <div className="px-3.5 py-2.5 bg-slate-50/60 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Active Godown</span>
                    <span className="font-medium text-slate-800">Central Godown</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Security Clearance</span>
                    <span className="font-medium text-slate-800">System Admin (Full)</span>
                  </div>
                </div>

                {/* Quick Menu Actions */}
                <div className="p-1">
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsClearanceModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                  >
                    <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>View Security Clearance & Roles</span>
                  </button>

                  <a
                    href="http://192.168.29.171:8000/app/user"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsDropdownOpen(false)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100/80 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Warehouse className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Frappe Desk Administration</span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </a>
                </div>

                {/* Sign Out */}
                <div className="p-1">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Detailed Clearance Dialog if requested */}
      {isClearanceModalOpen && (
        <UserProfileModal onClose={() => setIsClearanceModalOpen(false)} />
      )}
    </header>
  );
};

export default Header;
