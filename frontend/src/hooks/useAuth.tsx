import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/auth';

interface AuthContextType {
  user: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isDemo: boolean;
  login: (usr: string, pwd: string) => Promise<boolean>;
  logout: () => Promise<void>;
  enterDemoMode: () => void;
  checkSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<string | null>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkSession = async () => {
    setIsLoading(true);
    try {
      const loggedUser = await authApi.getLoggedUser();
      if (loggedUser) {
        setUser(loggedUser);
        setIsDemo(false);
      }
    } catch {
      // not logged in
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const login = async (usr: string, pwd: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      await authApi.login(usr, pwd);
      const loggedUser = await authApi.getLoggedUser();
      setUser(loggedUser || usr);
      setIsDemo(false);
      return true;
    } catch (err) {
      console.error('Login error:', err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const enterDemoMode = () => {
    setUser('Administrator (Preview Mode)');
    setIsDemo(true);
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (!isDemo) {
        await authApi.logout();
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
      setIsDemo(false);
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isDemo,
        login,
        logout,
        enterDemoMode,
        checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
