import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { EnvelopeSimple, FacebookLogo, InstagramLogo, MagnifyingGlass, MapPin, Moon, Phone, ShoppingBag, SignOut, Sun, XLogo } from '@phosphor-icons/react';
import { Brand } from '../components/ui.jsx';
import { ScrollToTop } from '../components/Guards.jsx';
import { useCustomerAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatTime } from '../utils/format.js';

const links = [
  ['/', 'Home'], ['/menu', 'Menu'], ['/about', 'About'], ['/gallery', 'Gallery'],
  ['/reserve', 'Reserve'], ['/reviews', 'Reviews'], ['/contact', 'Contact']
];

export default function CustomerLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { theme, toggle } = useTheme();
  const { user, logout } = useCustomerAuth();
  const { count } = useCart();
  const { settings } = useSettings();

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <div className="site-shell">
      <ScrollToTop />
      <a className="skip-link" href="#main">Skip to content</a>
      <header>
        <nav className="nav" aria-label="Main">
          <Brand name={settings.cafe_name} />
          <div className="nav-links">
            {links.map(([to, text]) => <NavLink key={to} to={to} end={to === '/'} className="nav-link">{text}</NavLink>)}
          </div>
          <div className="nav-actions">
            <Link to="/menu?search=1" className="icon-btn nav-search" aria-label="Search the menu"><MagnifyingGlass size={20} /></Link>
            <button className="icon-btn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link to="/cart" className="icon-btn" aria-label={`Cart, ${count} items`}>
              <ShoppingBag size={20} />
              {count > 0 && <span className="cart-count">{count}</span>}
            </Link>
            <Link to={user ? '/account' : '/signup'} className="btn btn-outline btn-sm nav-account">
              {user ? 'Account' : 'Sign Up'}
            </Link>
            <button className="icon-btn menu-toggle" aria-label="Menu" aria-expanded={open} aria-controls="mobile-panel" onClick={() => setOpen((o) => !o)}>
              <span /><span />
            </button>
          </div>
        </nav>
        <div id="mobile-panel" className={`mobile-panel ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open ? '' : undefined}>
          {links.map(([to, text], i) => (
            <NavLink key={to} to={to} end={to === '/'} style={{ '--i': i }}>{text}</NavLink>
          ))}
          <div className="panel-foot panel-item" style={{ '--i': links.length }}>
            {user ? (
              <>
                <Link to="/account" className="btn btn-primary btn-block">My account</Link>
                <button className="btn btn-secondary btn-block" onClick={logout}><SignOut size={18} /> Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-block">Sign in</Link>
                <Link to="/signup" className="btn btn-secondary btn-block">Create an account</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main"><Outlet /></main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div className="stack-2">
              <Brand name={settings.cafe_name} />
              <p className="body-6 muted measure">{settings.tagline}</p>
              <div className="social">
                <a className="icon-btn" href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramLogo size={20} /></a>
                <a className="icon-btn" href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookLogo size={20} /></a>
                <a className="icon-btn" href={settings.x} target="_blank" rel="noreferrer" aria-label="X"><XLogo size={20} /></a>
              </div>
            </div>
            <div className="stack-2">
              <h2 className="title-3">Explore</h2>
              <ul className="body-6 muted">
                <li><Link to="/menu">Menu</Link></li><li><Link to="/reserve">Book a table</Link></li>
                <li><Link to="/about">Our story</Link></li><li><Link to="/gallery">Gallery</Link></li>
              </ul>
            </div>
            <div className="stack-2">
              <h2 className="title-3">Your account</h2>
              <ul className="body-6 muted">
                <li><Link to="/login">Sign in</Link></li><li><Link to="/signup">Create an account</Link></li>
                <li><Link to="/account">Orders and bookings</Link></li><li><Link to="/admin/login">Staff sign in</Link></li>
              </ul>
            </div>
            <div className="stack-2">
              <h2 className="title-3">Visit us</h2>
              <ul className="body-6 muted">
                <li className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><MapPin size={18} style={{ flex: 'none', marginTop: 'var(--s-25)' }} /> <span>{settings.address}</span></li>
                <li className="row" style={{ flexWrap: 'nowrap' }}><Phone size={18} /> <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a></li>
                <li className="row" style={{ flexWrap: 'nowrap' }}><EnvelopeSimple size={18} /> <a href={`mailto:${settings.email}`}>{settings.email}</a></li>
                <li>Open daily, {formatTime(settings.opening_time)} to {formatTime(settings.closing_time)}</li>
              </ul>
            </div>
          </div>
          <div className="footer-base caption-2">
            <span>© {new Date().getFullYear()} {settings.cafe_name}. All rights reserved.</span>
            <span className="row"><Link to="/privacy">Privacy policy</Link><Link to="/terms">Terms of use</Link></span>
          </div>
        </div>
      </footer>
    </div>
  );
}
