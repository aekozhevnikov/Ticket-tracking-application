import { useState, useEffect, useCallback } from 'react';
import { authApi, setUnauthorizedHandler } from '../api/tickets';
import type { AuthUser } from '../types';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMe = useCallback(async () => {
    try {
      const u = await authApi.me();
      setUser(u);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    fetchMe();
  }, [fetchMe]);

  const login = useCallback(async (username: string, password: string) => {
    setError(null);
    try {
      const u = await authApi.login(username, password);
      setUser(u);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ошибка входа';
      setError(message);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore logout errors
    }
    setUser(null);
  }, []);

  return { user, loading, error, login, logout, setError };
}
