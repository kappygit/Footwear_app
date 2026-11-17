import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Lock, User, AlertCircle, ArrowRight, Eye } from 'lucide-react';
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
    <div className="min-h-screen bg-[#F3F4F8] flex flex-col justify-center items-center px-4 relative overflow-hidden font-sans">
      {/* Background Soft Blobs */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white rounded-3xl shadow-[0_12px_40px_-8px_rgba(0,0,0,0.06)] p-8 border border-slate-200/80 relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-13 h-13 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold mx-auto mb-3.5 shadow-lg shadow-blue-500/25">
            <Sparkles className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Karishma ERP
          </h1>
          <p className="text-xs text-slate-400 font-semibold tracking-wider uppercase mt-1">
            ENTERPRISE PLATFORM
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-start gap-3 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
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
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Frappe password"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-[#18181B] hover:bg-black disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md shadow-black/15 transition flex items-center justify-center gap-2 mt-6 cursor-pointer"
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
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer"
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
