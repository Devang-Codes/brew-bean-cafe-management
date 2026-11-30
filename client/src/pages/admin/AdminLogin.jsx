import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ShieldCheck } from '@phosphor-icons/react';
import { Field, FormError } from '../../components/ui.jsx';
import { useAdminAuth } from '../../context/AuthContext.jsx';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { PasswordInput } from '../customer/AuthPages.jsx';
import { compact, isEmail } from '../../utils/validate.js';

export default function AdminLogin() {
  usePageMeta('Admin sign in');
  const { user, login } = useAdminAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault(); setFormError('');
    const next = compact({ email: isEmail(form.email) ? '' : 'Enter a valid email address.', password: form.password ? '' : 'Enter your password.' });
    setErrors(next); if (Object.keys(next).length) return;
    setBusy(true);
    try { await login(form.email, form.password); navigate('/admin', { replace: true }); }
    catch (err) { setFormError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="login-wrap admin-theme">
      <form className="card stack-3 login-card" onSubmit={submit} noValidate>
        <span className="confirm-icon" style={{ width: 'var(--s-600)', height: 'var(--s-600)' }}><ShieldCheck size={24} /></span>
        <div className="stack-1"><h1 className="heading-4">Admin sign in</h1><p className="body-6 muted">For cafe staff only. Customers sign in from the main website.</p></div>
        <FormError message={formError} />
        <Field label="Admin email" htmlFor="a-email" error={errors.email}><input id="a-email" type="email" className="input" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password" htmlFor="a-pass" error={errors.password}><PasswordInput id="a-pass" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
        <Link to="/" className="text-link body-5">Back to the website</Link>
      </form>
    </div>
  );
}
