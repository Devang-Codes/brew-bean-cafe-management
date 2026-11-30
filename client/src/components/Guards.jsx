import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth, useCustomerAuth } from '../context/AuthContext.jsx';
import { Skeleton } from './ui.jsx';

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const Loading = () => <div className="container page-top"><Skeleton height={240} /></div>;

export function CustomerGuard({ children }) {
  const { user, loading } = useCustomerAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return children;
}

export function AdminGuard({ children }) {
  const { user, loading } = useAdminAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/admin/login" replace />;
  return children;
}
