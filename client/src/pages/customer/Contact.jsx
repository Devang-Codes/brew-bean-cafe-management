import { useState } from 'react';
import { CheckCircle, Clock, EnvelopeSimple, FacebookLogo, InstagramLogo, MapPin, Phone, XLogo } from '@phosphor-icons/react';
import { Field, FormError } from '../../components/ui.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatTime } from '../../utils/format.js';
import { compact, isEmail, isPhone } from '../../utils/validate.js';

export default function Contact() {
  usePageMeta('Contact', 'Send Brew & Bean a message or find our address, phone number and opening hours.');
  const { settings } = useSettings();
  const empty = { name: '', email: '', phone: '', subject: '', message: '' };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError(''); setSent('');
    const next = compact({
      name: form.name.trim().length < 2 ? 'Enter your name.' : '',
      email: isEmail(form.email) ? '' : 'Enter a valid email address.',
      phone: !form.phone || isPhone(form.phone) ? '' : 'Enter a valid phone number.',
      message: form.message.trim().length < 10 ? 'Write at least 10 characters.' : ''
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try { const r = await api.post('/contact', form); setSent(r.message); setForm(empty); }
    catch (err) { setFormError(err.message); setErrors(err.fields || {}); }
    finally { setBusy(false); }
  };

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <h1 className="heading-2">Contact us</h1>
        <p className="body-3 muted measure">Questions about an order, a group booking or an event? Write to us and we will reply within one working day.</p>
      </div>
      <div className="two-col">
        <form className="card stack-3" onSubmit={submit} noValidate>
          {sent && <div className="notice success" role="status"><CheckCircle size={20} weight="bold" /><span>{sent}</span></div>}
          <FormError message={formError} />
          <div className="form-grid two">
            <Field label="Your name" htmlFor="c-name" error={errors.name}><input id="c-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Email address" htmlFor="c-email" error={errors.email}><input id="c-email" type="email" className="input" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Phone number" htmlFor="c-phone" error={errors.phone} hint="Optional"><input id="c-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Subject" htmlFor="c-subject" hint="Optional"><input id="c-subject" className="input" value={form.subject} onChange={(e) => set('subject', e.target.value)} /></Field>
            <Field label="Message" htmlFor="c-message" error={errors.message} className="span-2"><textarea id="c-message" className="textarea" maxLength={1500} value={form.message} onChange={(e) => set('message', e.target.value)} /></Field>
          </div>
          <div><button className="btn btn-primary" disabled={busy}>{busy ? 'Sending' : 'Send message'}</button></div>
        </form>
        <aside className="card-flat stack-3">
          <h2 className="heading-6">Find us</h2>
          <ul className="stack-2 body-6">
            <li className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><MapPin size={20} style={{ flex: 'none' }} /> {settings.address}</li>
            <li className="row" style={{ flexWrap: 'nowrap' }}><Phone size={20} /> <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a></li>
            <li className="row" style={{ flexWrap: 'nowrap' }}><EnvelopeSimple size={20} /> <a href={`mailto:${settings.email}`}>{settings.email}</a></li>
            <li className="row" style={{ flexWrap: 'nowrap' }}><Clock size={20} /> Daily, {formatTime(settings.opening_time)} to {formatTime(settings.closing_time)}</li>
          </ul>
          <div className="social">
            <a className="icon-btn" href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramLogo size={22} /></a>
            <a className="icon-btn" href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookLogo size={22} /></a>
            <a className="icon-btn" href={settings.x} target="_blank" rel="noreferrer" aria-label="X"><XLogo size={22} /></a>
          </div>
        </aside>
      </div>
    </div>
  );
}
