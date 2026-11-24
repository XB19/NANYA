import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from '../api/client';
import type { Role, User } from '../api/types';

export type Module =
  | 'referentiel' | 'transport' | 'vente' | 'versement' | 'tresorerie' | 'compta' | 'rh' | 'validation' | 'admin';

/** Miroir de Perms.java : qui peut écrire dans quel module. */
const WRITERS: Record<Module, Role[]> = {
  referentiel: ['ADMIN', 'LOGISTICIEN', 'COMPTABLE', 'CAISSIERE'],
  transport: ['ADMIN', 'LOGISTICIEN', 'COMPTABLE'],
  vente: ['ADMIN', 'CAISSIERE', 'LOGISTICIEN', 'COMPTABLE'],
  versement: ['ADMIN', 'CAISSIERE', 'COMPTABLE'],
  tresorerie: ['ADMIN', 'CAISSIERE', 'COMPTABLE'],
  compta: ['ADMIN', 'COMPTABLE'],
  rh: ['ADMIN', 'COMPTABLE'],
  validation: ['ADMIN', 'DAF', 'GERANT', 'COMPTABLE'],
  admin: ['ADMIN'],
};

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  can: (m: Module) => boolean;
}

const AuthContext = createContext<AuthState>(null as unknown as AuthState);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!tokenStore.get()) {
      setLoading(false);
      return;
    }
    api.get<User>('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const r = await api.post<{ token: string; user: User }>('/auth/login', { username, password });
    tokenStore.set(r.data.token);
    setUser(r.data.user);
  }, []);

  const can = useCallback((m: Module) => !!user && WRITERS[m].includes(user.role), [user]);

  const value = useMemo(() => ({ user, loading, login, logout, can }), [user, loading, login, logout, can]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
