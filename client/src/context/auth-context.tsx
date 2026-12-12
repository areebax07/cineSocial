'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  setTokenAndLoadUser: (token: string) => Promise<User | null>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchMe = async (): Promise<User | null> => {
    try {
      const token = localStorage.getItem('cinesocial_token');
      if (!token) {
        setUser(null);
        setLoading(false);
        return null;
      }
      const { data } = await api.get<User>('/auth/me');
      setUser(data);
      return data;
    } catch {
      localStorage.removeItem('cinesocial_token');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const setTokenAndLoadUser = async (token: string) => {
    localStorage.setItem('cinesocial_token', token);
    setLoading(true);
    return await fetchMe();
  };

  const refreshUser = async () => {
    await fetchMe();
  };

  const logout = () => {
    localStorage.removeItem('cinesocial_token');
    setUser(null);
    router.push('/login');
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, setTokenAndLoadUser, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}