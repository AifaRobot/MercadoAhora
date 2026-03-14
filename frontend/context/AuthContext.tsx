'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '../lib/types';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  login: (session: Session) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  login: () => {},
  logout: () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('mercadoahora_session');
      if (stored) setSession(JSON.parse(stored));
    } catch {}
    setIsLoading(false);
  }, []);

  const login = useCallback((s: Session) => {
    localStorage.setItem('mercadoahora_session', JSON.stringify(s));
    setSession(s);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('mercadoahora_session');
    setSession(null);
    window.location.href = '/';
  }, []);

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
