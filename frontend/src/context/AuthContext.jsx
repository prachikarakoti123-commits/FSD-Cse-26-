import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'spendwise_token';
const USER_KEY = 'spendwise_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }, []);

  // Verify existing session on app startup
  useEffect(() => {
    const verifySession = async () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        setLoading(false);
        return;
      }
      try {
        const res = await authService.getProfile();
        if (res?.data?.user) {
          setUser(res.data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
        }
      } finally {
        setLoading(false);
      }
    };

    verifySession();
  }, [logout]);

  // Listen for 401 events emitted by the Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('spendwise:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('spendwise:unauthorized', handleUnauthorized);
  }, [logout]);

  const register = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      persistSession(res.data.user, res.data.token);
      return res;
    },
    [persistSession]
  );

  const login = useCallback(
    async (payload) => {
      const res = await authService.login(payload);
      persistSession(res.data.user, res.data.token);
      return res;
    },
    [persistSession]
  );

  const refreshProfile = useCallback(async () => {
    const res = await authService.getProfile();
    if (res?.data?.user) {
      setUser(res.data.user);
      localStorage.setItem(USER_KEY, JSON.stringify(res.data.user));
    }
    return res;
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      currency: user?.currency || 'USD',
      isAuthenticated: Boolean(token && user),
      loading,
      login,
      register,
      logout,
      refreshProfile,
      updateUser,
    }),
    [user, token, loading, login, register, logout, refreshProfile, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
