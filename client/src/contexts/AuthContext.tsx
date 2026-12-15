import React, { createContext, useCallback, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { changeAppLanguage, type SupportedLanguage } from '@/i18n';
import { apiRequest } from '@/lib/api';
import type { AuthUser } from '@/types/auth';
import { useTheme, type ThemeMode } from './ThemeContext';

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  email: string;
  password: string;
  role: 'STUDENT' | 'INSTRUCTOR';
  languagePreference?: SupportedLanguage;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setAuthUser: (user: AuthUser) => void;
  updatePreferences: (prefs: {
    languagePreference?: SupportedLanguage;
    themePreference?: ThemeMode;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
const AUTH_QUERY_KEY = ['auth', 'me'] as const;

export function getDashboardPathForRole(role: AuthUser['role']): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'INSTRUCTOR':
      return '/instructor';
    case 'STUDENT':
    default:
      return '/student';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const { setTheme } = useTheme();

  const { data: user = null, isLoading } = useQuery<AuthUser | null>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await apiRequest<{ user: AuthUser }>('/api/auth/me');
        return res.user;
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const syncUserPreferences = useCallback(
    (nextUser: AuthUser) => {
      if (nextUser.languagePreference === 'en' || nextUser.languagePreference === 'my') {
        changeAppLanguage(nextUser.languagePreference);
      }
      if (nextUser.themePreference === 'light' || nextUser.themePreference === 'dark') {
        setTheme(nextUser.themePreference);
      }
    },
    [setTheme],
  );

  const login = useCallback(
    async (payload: LoginPayload): Promise<AuthUser> => {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, res.user);
      syncUserPreferences(res.user);
      return res.user;
    },
    [queryClient, syncUserPreferences],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<AuthUser> => {
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, res.user);
      return res.user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, false);
    } finally {
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
    }
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
  }, [queryClient]);

  const setAuthUser = useCallback(
    (nextUser: AuthUser) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, nextUser);
    },
    [queryClient],
  );

  const updatePreferences = useCallback(
    async (prefs: { languagePreference?: SupportedLanguage; themePreference?: ThemeMode }) => {
      if (!user) return;
      const res = await apiRequest<{ user: AuthUser }>('/api/auth/preferences', {
        method: 'PATCH',
        body: JSON.stringify(prefs),
      });
      queryClient.setQueryData(AUTH_QUERY_KEY, res.user);
    },
    [queryClient, user],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        setAuthUser,
        updatePreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
