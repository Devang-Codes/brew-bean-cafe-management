import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ChatCircleText, ClipboardText, ForkKnife, Gear, Receipt, SignOut, SquaresFour, Star, Storefront, Table, Tag, Users } from '@phosphor-icons/react';
import { Brand } from '../components/ui.jsx';
import { useAdminAuth } from '../context/AuthContext.jsx';

const nav = [
  ['/admin', 'Dashboard', SquaresFour, true], ['/admin/orders', 'Orders', Receipt], ['/admin/reservations', 'Reservations', ClipboardText],
  ['/admin/menu', 'Menu', ForkKnife], ['/admin/tables', 'Tables', Table], ['/admin/customers', 'Customers', Users], ['/admin/promos', 'Promo codes', Tag],
  ['/admin/reviews', 'Reviews', Star], ['/admin/messages', 'Messages', ChatCircleText], ['/admin/settings', 'Settings', Gear]
];

export default function AdminLayout() {
  const { user, logout } = useAdminAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/admin/login'); };

  return (
    <div className="admin-shell admin-theme">
      <a className="skip-link" href="#admin-main">Skip to content</a>
      <aside className="admin-side" aria-label="Admin">
        <div style={{ padding: 'var(--s-75) var(--s-100) var(--s-200)' }}><Brand to="/admin" name="Brew & Bean" /><p className="caption-4 muted" style={{ marginTop: 'var(--s-50)' }}>Admin dashboard</p></div>
        {nav.map(([to, text, Icon, end]) => (
          <NavLink key={to} to={to} end={end} className="side-link"><Icon size={20} /> {text}</NavLink>
        ))}
        <div style={{ marginTop: 'auto' }} className="stack-1">
          <NavLink to="/" className="side-link"><Storefront size={20} /> View website</NavLink>
          <button className="side-link" onClick={signOut}><SignOut size={20} /> Sign out</button>
        </div>
      </aside>
      <div style={{ minWidth: 0 }}>
        <div className="admin-top">
          <span className="body-4">{user && user.name}</span>
          <div className="row" style={{ gap: 'var(--s-50)' }}>
            <button className="btn btn-secondary btn-sm" onClick={signOut}><SignOut size={16} /> Sign out</button>
          </div>
        </div>
        <nav className="admin-mobile-nav" aria-label="Admin sections">
          {nav.map(([to, text, , end]) => <NavLink key={to} to={to} end={end} className="tab" style={({ isActive }) => (isActive ? { background: 'var(--accent)', color: 'var(--accent-text)', borderColor: 'var(--accent)' } : undefined)}>{text}</NavLink>)}
        </nav>
        <main id="admin-main" className="admin-main"><Outlet /></main>
      </div>
    </div>
  );
}
