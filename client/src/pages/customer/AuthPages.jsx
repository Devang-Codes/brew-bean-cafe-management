import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { Field, FormError } from '../../components/ui.jsx';
import { useCustomerAuth } from '../../context/AuthContext.jsx';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { compact, isEmail, isPhone, passwordProblem } from '../../utils/validate.js';

export function PasswordInput({ id, value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} className="input" type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeSlash size={20} /> : <Eye size={20} />}</button>
    </div>
  );
}

// Only allow redirects to pages inside this site.
const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/account');

export function Login() {
  usePageMeta('Sign in');
  const { user, login } = useCustomerAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const next = compact({ email: isEmail(form.email) ? '' : 'Enter a valid email address.', password: form.password ? '' : 'Enter your password.' });
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await login(form.email, form.password); navigate(safeNext(params.get('next')), { replace: true }); }
    catch (err) { setFormError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <form className="card stack-3 login-card" style={{ marginInline: 'auto' }} onSubmit={submit} noValidate>
        <div className="stack-1"><h1 className="heading-4">Sign in</h1><p className="body-6 muted">Welcome back. Sign in to order, book and track your visits.</p></div>
        <FormError message={formError} />
        <Field label="Email address" htmlFor="l-email" error={errors.email}><input id="l-email" type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password" htmlFor="l-pass" error={errors.password}><PasswordInput id="l-pass" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
        <p className="body-6 muted">New here? <Link className="text-link" to={`/signup${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`}>Create an account</Link></p>
      </form>
    </div>
  );
}

export function Signup() {
  usePageMeta('Create an account');
  const { user, register } = useCustomerAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const next = compact({
      name: form.name.trim().length < 2 ? 'Enter your full name.' : '',
      email: isEmail(form.email) ? '' : 'Enter a valid email address.',
      phone: !form.phone || isPhone(form.phone) ? '' : 'Enter a valid phone number.',
      password: passwordProblem(form.password)
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { await register(form); navigate(safeNext(params.get('next')), { replace: true }); }
    catch (err) { setFormError(err.message); setErrors(err.fields || {}); } finally { setBusy(false); }
  };

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <form className="card stack-3 login-card" style={{ marginInline: 'auto' }} onSubmit={submit} noValidate>
        <div className="stack-1"><h1 className="heading-4">Create your account</h1><p className="body-6 muted">Track orders, manage table bookings and leave reviews.</p></div>
        <FormError message={formError} />
        <Field label="Full name" htmlFor="s-name" error={errors.name}><input id="s-name" className="input" autoComplete="name" value={form.name} onChange={set('name')} /></Field>
        <Field label="Email address" htmlFor="s-email" error={errors.email}><input id="s-email" type="email" className="input" autoComplete="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Phone number" htmlFor="s-phone" error={errors.phone} hint="Optional"><input id="s-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={set('phone')} /></Field>
        <Field label="Password" htmlFor="s-pass" error={errors.password} hint="At least 8 characters with a letter and a number."><PasswordInput id="s-pass" autoComplete="new-password" value={form.password} onChange={set('password')} /></Field>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account' : 'Create account'}</button>
        <p className="body-6 muted">Already registered? <Link className="text-link" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
