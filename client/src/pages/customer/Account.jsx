import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CalendarBlank, ChatCircleText, Receipt, SignOut, User } from '@phosphor-icons/react';
import { Stars } from '../../components/Rating.jsx';
import { EmptyState, Field, FormError, LoadError, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useCustomerAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate, formatDateTime, formatTime, label, money } from '../../utils/format.js';
import { compact, isPhone, passwordProblem } from '../../utils/validate.js';
import { PasswordInput } from './AuthPages.jsx';
import { OrderTimeline } from './OrderConfirmation.jsx';
import { ReviewForm } from './Reviews.jsx';

const tabs = [['overview', 'Overview', User], ['orders', 'Orders', Receipt], ['reservations', 'Reservations', CalendarBlank], ['reviews', 'Reviews', ChatCircleText], ['profile', 'Profile', User]];

function Overview({ go }) {
  const { user } = useCustomerAuth();
  const orders = useFetch('/me/orders', 'customer');
  const resv = useFetch('/me/reservations', 'customer');
  const today = new Date().toISOString().slice(0, 10);
  const active = orders.data ? orders.data.filter((o) => !['completed', 'cancelled'].includes(o.status)) : [];
  const upcoming = resv.data ? resv.data.filter((r) => r.date >= today && ['pending', 'confirmed'].includes(r.status)) : [];
  return (
    <div className="stack-3">
      <div className="stack-1"><h2 className="heading-4">Hello, {user.name.split(' ')[0]}</h2><p className="body-3 muted">Here is what is happening with your orders and bookings.</p></div>
      <div className="grid grid-3">
        <div className="stat"><span className="caption-1 muted">Active orders</span><span className="stat-value">{orders.loading ? '–' : active.length}</span><button className="text-link body-5" style={{ textAlign: 'left' }} onClick={() => go('orders')}>View orders</button></div>
        <div className="stat"><span className="caption-1 muted">Upcoming bookings</span><span className="stat-value">{resv.loading ? '–' : upcoming.length}</span><button className="text-link body-5" style={{ textAlign: 'left' }} onClick={() => go('reservations')}>View bookings</button></div>
        <div className="stat"><span className="caption-1 muted">Total orders</span><span className="stat-value">{orders.loading ? '–' : orders.data ? orders.data.length : 0}</span><Link to="/menu" className="text-link body-5">Order again</Link></div>
      </div>
    </div>
  );
}

function Orders() {
  const { data, setData, loading, error, reload } = useFetch('/me/orders', 'customer');
  const toast = useToast();
  const cancel = async (o) => {
    try { const r = await api.post(`/me/orders/${o.id}/cancel`, {}, 'customer'); setData((list) => list.map((x) => (x.id === o.id ? r : x))); toast(`Order ${o.code} cancelled`); }
    catch (err) { toast(err.message, 'error'); }
  };
  if (loading) return <SkeletonRows />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data.length) return <EmptyState icon={Receipt} title="No orders yet" text="When you place an order you can follow it here." action={<Link to="/menu" className="btn btn-primary">Browse the menu</Link>} />;
  return (
    <div className="stack-2">
      {data.map((o) => (
        <article key={o.id} className="list-item">
          <div className="row-between"><div className="row"><h3 className="title-2">{o.code}</h3><StatusBadge status={o.status} /><span className={`badge ${o.payment_status === 'paid' ? 'good' : 'warn'}`}>Payment {o.payment_status}</span></div><span className="caption-2 muted">{formatDateTime(o.created_at)}</span></div>
          <OrderTimeline status={o.status} />
          <p className="body-6 muted">{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}</p>
          <div className="row-between"><span className="price">{money(o.total)} <span className="caption-2 muted">{label(o.order_type)}</span></span>
            <div className="row">
              <Link to={`/order/${o.id}`} className="btn btn-secondary btn-sm">Details</Link>
              {o.status === 'pending' && <button className="btn btn-danger btn-sm" onClick={() => cancel(o)}>Cancel order</button>}
            </div></div>
        </article>
      ))}
    </div>
  );
}

function Reservations() {
  const { data, setData, loading, error, reload } = useFetch('/me/reservations', 'customer');
  const toast = useToast();
  const cancel = async (r) => {
    try { const x = await api.post(`/me/reservations/${r.id}/cancel`, {}, 'customer'); setData((list) => list.map((y) => (y.id === r.id ? x : y))); toast(`Booking ${r.code} cancelled`); }
    catch (err) { toast(err.message, 'error'); }
  };
  if (loading) return <SkeletonRows />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data.length) return <EmptyState icon={CalendarBlank} title="No bookings yet" text="Reserve a table and it will be listed here." action={<Link to="/reserve" className="btn btn-primary">Book a table</Link>} />;
  return (
    <div className="stack-2">
      {data.map((r) => (
        <article key={r.id} className="list-item">
          <div className="row-between"><div className="row"><h3 className="title-2">{r.code}</h3><StatusBadge status={r.status} /></div><span className="caption-2 muted">{formatDate(r.date)} at {formatTime(r.time)}</span></div>
          <p className="body-6 muted">{r.guests} guests · {r.table_name || 'Table to be assigned'}{r.special_request ? ` · ${r.special_request}` : ''}</p>
          {r.can_cancel && <div><button className="btn btn-danger btn-sm" onClick={() => cancel(r)}>Cancel booking</button></div>}
        </article>
      ))}
    </div>
  );
}

function MyReviews() {
  const { data, loading, error, reload } = useFetch('/me/reviews', 'customer');
  return (
    <div className="stack-3">
      <section className="card stack-2"><h3 className="heading-6">Write a review</h3><ReviewForm onDone={reload} /></section>
      {loading ? <SkeletonRows rows={2} /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={ChatCircleText} title="No reviews yet" text="Your reviews and their approval status will show here." /> : (
        <div className="stack-2">{data.map((r) => (
          <article key={r.id} className="list-item"><div className="row-between"><Stars value={r.rating} /><StatusBadge status={r.status} /></div><p className="body-3">{r.comment}</p><p className="caption-2 muted">{formatDate(r.created_at)}</p></article>
        ))}</div>
      )}
    </div>
  );
}

function Profile() {
  const { user, setUser } = useCustomerAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [errors, setErrors] = useState({});
  const [pwErrors, setPwErrors] = useState({});
  const [formError, setFormError] = useState('');

  const save = async (e) => {
    e.preventDefault(); setFormError('');
    const next = compact({ name: form.name.trim().length < 2 ? 'Enter your full name.' : '', phone: !form.phone || isPhone(form.phone) ? '' : 'Enter a valid phone number.' });
    setErrors(next); if (Object.keys(next).length) return;
    try { const r = await api.put('/me', form, 'customer'); setUser(r.user); toast('Profile updated'); } catch (err) { setFormError(err.message); }
  };
  const changePw = async (e) => {
    e.preventDefault();
    const next = compact({ currentPassword: pw.currentPassword ? '' : 'Enter your current password.', newPassword: passwordProblem(pw.newPassword) });
    setPwErrors(next); if (Object.keys(next).length) return;
    try { await api.put('/me/password', pw, 'customer'); setPw({ currentPassword: '', newPassword: '' }); toast('Password updated'); } catch (err) { setPwErrors(err.fields || { currentPassword: err.message }); }
  };
  return (
    <div className="stack-3">
      <form className="card stack-2" onSubmit={save} noValidate>
        <h3 className="heading-6">Profile</h3><FormError message={formError} />
        <div className="form-grid two">
          <Field label="Full name" htmlFor="p-name" error={errors.name}><input id="p-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Phone number" htmlFor="p-phone" error={errors.phone}><input id="p-phone" type="tel" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          <Field label="Email address" htmlFor="p-email" hint="Your email cannot be changed here." className="span-2"><input id="p-email" className="input" value={user.email} disabled /></Field>
        </div>
        <div><button className="btn btn-primary">Save changes</button></div>
      </form>
      <form className="card stack-2" onSubmit={changePw} noValidate>
        <h3 className="heading-6">Change password</h3>
        <div className="form-grid two">
          <Field label="Current password" htmlFor="pw-cur" error={pwErrors.currentPassword}><PasswordInput id="pw-cur" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
          <Field label="New password" htmlFor="pw-new" error={pwErrors.newPassword}><PasswordInput id="pw-new" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
        </div>
        <div><button className="btn btn-secondary">Update password</button></div>
      </form>
    </div>
  );
}

export default function Account() {
  usePageMeta('My account');
  const [params, setParams] = useSearchParams();
  const { logout } = useCustomerAuth();
  const navigate = useNavigate();
  const tab = tabs.some((t) => t[0] === params.get('tab')) ? params.get('tab') : 'overview';
  const go = (t) => setParams({ tab: t });
  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <h1 className="heading-2" style={{ marginBottom: 'var(--s-400)' }}>My account</h1>
      <div className="account-grid">
        <nav className="side-nav" aria-label="Account sections">
          {tabs.map(([key, text, Icon]) => <button key={key} className="side-link" aria-current={tab === key ? 'page' : undefined} onClick={() => go(key)}><Icon size={20} /> {text}</button>)}
          <button className="side-link" onClick={() => { logout(); navigate('/'); }}><SignOut size={20} /> Sign out</button>
        </nav>
        <div>
          {tab === 'overview' && <Overview go={go} />}
          {tab === 'orders' && <Orders />}
          {tab === 'reservations' && <Reservations />}
          {tab === 'reviews' && <MyReviews />}
          {tab === 'profile' && <Profile />}
        </div>
      </div>
    </div>
  );
}
