import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Lock, User, AlertCircle, ArrowRight, Eye } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';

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
        setError('Invalid login credentials. Enter your Frappe password, or click "Explore ERP in Preview Mode" below.');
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
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4 font-sans">
      <div className="w-full max-w-sm bg-white rounded-lg shadow-sm p-6 sm:p-8 border border-gray-200">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white mx-auto mb-3 shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900 tracking-tight">
            Karishma Footwear ERP
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Sign in to access your enterprise dashboard
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-error-50 border border-error-200 text-error-700 p-3 rounded-md flex items-start gap-2.5 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-error-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Frappe Username / Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Administrator"
                className="w-full h-9 pl-9 pr-3 text-xs text-gray-900 bg-white border border-gray-300 rounded-md shadow-xs focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Frappe password"
                className="w-full h-9 pl-9 pr-3 text-xs text-gray-900 bg-white border border-gray-300 rounded-md shadow-xs focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-colors"
              />
            </div>
          </div>

          <Button
            type="submit"
            loading={isSubmitting}
            className="w-full mt-2"
          >
            <span>Sign in to ERP</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </form>

        {/* Demo / Preview Button */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Button
            onClick={handleDemoMode}
            type="button"
            variant="secondary"
            className="w-full"
            icon={<Eye className="w-3.5 h-3.5 text-gray-500" />}
          >
            Explore ERP in Preview Mode
          </Button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-[11px] text-gray-400">
            Frappe Bench backend running at{' '}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-[10px] text-gray-600 font-mono">
              http://192.168.29.171:8000
            </code>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
