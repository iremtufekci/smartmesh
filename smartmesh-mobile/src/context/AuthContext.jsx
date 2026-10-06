import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { USE_MOCK_API, MOCK_SKIP_SESSION_RESTORE } from '../config/devMode';
import * as authService from '../services/authService';
import { clearSession, getToken, getUser, saveToken, saveUser } from '../utils/storage';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      const token = await getToken();
      const cached = await getUser();

      if (USE_MOCK_API) {
        if (MOCK_SKIP_SESSION_RESTORE) {
          await clearSession();
          return;
        }
        if (token && cached) setUser(cached);
        return;
      }

      if (!token) return;
      if (cached) setUser(cached);
      const profile = await authService.getProfile(cached);
      const nextUser = profile.user || profile;
      setUser(nextUser);
      await saveUser(nextUser);
    } catch {
      await clearSession();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    await saveToken(data.token);
    const nextUser = data.user;
    if (!nextUser) {
      const profile = await authService.getProfile();
      const resolved = profile?.user || profile;
      await saveUser(resolved);
      setUser(resolved);
      return resolved;
    }
    await saveUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const loginWithRole = useCallback(async (role) => {
    const data = await authService.testLoginByRole(role);
    await saveToken(data.token);
    let nextUser = data.user;
    if (!nextUser?.id) {
      const profile = await authService.getProfile();
      nextUser = profile?.user || profile || nextUser;
    }
    await saveUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback(async (nextUser) => {
    if (!nextUser) return;
    setUser(nextUser);
    await saveUser(nextUser);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, loginWithRole, logout, updateUser, isAuthenticated: Boolean(user) }),
    [user, loading, login, loginWithRole, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth AuthProvider icinde kullanilmali');
  return ctx;
}
