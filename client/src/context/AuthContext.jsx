import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from '../services/api.js';

// One factory builds two independent sessions: customer and admin.
function createAuth(realm, paths) {
  const Ctx = createContext(null);

  function Provider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(getToken(realm)));

    useEffect(() => {
      if (!getToken(realm)) return;
      api.get(paths.me, realm)
        .then((r) => setUser(r.user))
        .catch(() => setToken(realm, null))
        .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
      const onUnauthorized = (e) => { if (e.detail === realm) { setToken(realm, null); setUser(null); } };
      window.addEventListener('bb:unauthorized', onUnauthorized);
      return () => window.removeEventListener('bb:unauthorized', onUnauthorized);
    }, []);

    const login = useCallback(async (email, password) => {
      const r = await api.post(paths.login, { email, password });
      setToken(realm, r.token);
      setUser(r.user);
      return r.user;
    }, []);
    const register = useCallback(async (form) => {
      const r = await api.post(paths.register, form);
      setToken(realm, r.token);
      setUser(r.user);
      return r.user;
    }, []);
    const logout = useCallback(() => { setToken(realm, null); setUser(null); }, []);

    const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
  }
  return [Provider, () => useContext(Ctx)];
}

export const [CustomerAuthProvider, useCustomerAuth] = createAuth('customer', {
  me: '/auth/me', login: '/auth/login', register: '/auth/register'
});
export const [AdminAuthProvider, useAdminAuth] = createAuth('admin', {
  me: '/admin/auth/me', login: '/admin/auth/login'
});
