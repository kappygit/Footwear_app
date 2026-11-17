import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Lock, User, AlertCircle, ArrowRight, Eye } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const { login, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('Administrator');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const success = await login(username, password);
      if (success) {
        navigate('/');
      } else {
        setError('Invalid login credentials. Enter your Frappe password, or click "Explore in Preview Mode" below.');
      }
    } catch {
      setError('Connection to backend failed. Please verify Frappe bench is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoMode = () => {
    enterDemoMode();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center px-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-8 border border-slate-200">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-11 h-11 bg-indigo-600 rounded-[12px] flex items-center justify-center text-white mx-auto mb-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <Package className="w-6 h-6 stroke-[2.2]" />
          </div>
          <h1 className="text-[26px] font-bold text-slate-900 tracking-tight leading-tight">
            Karishma Footwear ERP
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Sign in to access your enterprise dashboard
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-[10px] flex items-start gap-2.5 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Frappe Username / Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Administrator or user email"
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Frappe password"
                className="w-full h-10 pl-10 pr-3.5 bg-white border border-slate-200 rounded-[10px] text-xs text-slate-900 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-150"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-[10px] text-xs shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center justify-center gap-2 mt-6 cursor-pointer"
          >
            {isSubmitting ? (
              'Authenticating...'
            ) : (
              <>
                <span>Sign in with Frappe Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Demo / Preview Button */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <button
            onClick={handleDemoMode}
            type="button"
            className="w-full h-10 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold rounded-[10px] text-xs shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>Explore ERP in Preview Mode (No Password)</span>
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-[11px] text-slate-400">
            Frappe Bench backend running at{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] text-slate-600 font-mono">
              http://192.168.29.171:8000
            </code>
          </p>
        </div>
      </div>
    </div>
  );
};
