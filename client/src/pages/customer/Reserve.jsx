import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Clock } from '@phosphor-icons/react';
import { Field, FormError, Skeleton } from '../../components/ui.jsx';
import { useCustomerAuth } from '../../context/AuthContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate, formatTime, todayISO } from '../../utils/format.js';
import { compact, isEmail, isPhone } from '../../utils/validate.js';

export default function Reserve() {
  usePageMeta('Book a table', 'Choose a date, time and table at Brew & Bean. See live availability and get a booking code.');
  const { user } = useCustomerAuth();
  const { settings } = useSettings();
  const toast = useToast();
  const [rules, setRules] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: todayISO(), guests: 2, time: '', tableId: '', specialRequest: '' });
  const [slots, setSlots] = useState(null);
  const [tables, setTables] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => { api.get('/reservations/rules').then(setRules).catch(() => {}); }, []);
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email, phone: f.phone || user.phone || '' }));
  }, [user]);

  useEffect(() => {
    if (!form.date) return;
    let live = true;
    setSlots(null);
    api.get(`/reservations/slots?date=${form.date}&guests=${form.guests}`)
      .then((s) => { if (live) { setSlots(s); setErrors((e) => ({ ...e, date: '' })); } })
      .catch((err) => { if (live) { setSlots([]); setErrors((e) => ({ ...e, date: err.message })); } });
    set('time', ''); set('tableId', ''); setTables([]);
    return () => { live = false; };
  }, [form.date, form.guests]);

  useEffect(() => {
    if (!form.time) return;
    api.get(`/reservations/availability?date=${form.date}&time=${form.time}&guests=${form.guests}`).then(setTables).catch(() => setTables([]));
  }, [form.time]);

  const maxDate = todayISO(rules ? rules.advanceDays : 30);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const next = compact({
      name: form.name.trim().length < 2 ? 'Enter your name.' : '',
      email: isEmail(form.email) ? '' : 'Enter a valid email address.',
      phone: isPhone(form.phone) ? '' : 'Enter a valid phone number.',
      time: form.time ? '' : 'Choose a time.',
      guests: form.guests >= 1 && form.guests <= 20 ? '' : 'Choose between 1 and 20 guests.'
    });
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const r = await api.post('/reservations', { ...form, guests: Number(form.guests), tableId: form.tableId || null }, 'customer');
      setDone(r);
      toast('Booking received');
    } catch (err) {
      setErrors(err.fields || {});
      setFormError(err.message);
    } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
        <div className="card stack-3 measure" style={{ marginInline: 'auto' }}>
          <span className="confirm-icon"><CalendarCheck size={32} /></span>
          <h1 className="heading-4">Your booking is received</h1>
          <p className="body-3 muted">The cafe will confirm it shortly. Keep your booking code handy.</p>
          <dl className="stack-1" style={{ margin: 0 }}>
            {[['Booking code', done.code], ['Date', formatDate(done.date)], ['Time', formatTime(done.time)], ['Guests', done.guests], ['Table', done.table_name], ['Status', 'Pending confirmation']].map(([k, v]) => (
              <div className="sum-row" key={k}><dt className="muted">{k}</dt><dd style={{ margin: 0 }} className="body-1">{v}</dd></div>
            ))}
          </dl>
          <div className="row">
            {user ? <Link to="/account?tab=reservations" className="btn btn-primary">View my bookings</Link> : <Link to="/signup" className="btn btn-primary">Create an account to manage bookings</Link>}
            <button className="btn btn-secondary" onClick={() => { setDone(null); set('time', ''); set('specialRequest', ''); }}>Make another booking</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <h1 className="heading-2">Book a table</h1>
        <p className="body-3 muted measure">Pick a date and party size to see the times that still have a free table.{rules && ` Each booking holds a table for ${rules.durationMinutes} minutes.`}</p>
      </div>
      <form className="two-col" onSubmit={submit} noValidate>
        <div className="card stack-3">
          <FormError message={formError} />
          <div className="form-grid two">
            <Field label="Date" htmlFor="r-date" error={errors.date}>
              <input id="r-date" type="date" className="input" min={todayISO()} max={maxDate} value={form.date} onChange={(e) => set('date', e.target.value)} />
            </Field>
            <Field label="Number of guests" htmlFor="r-guests" error={errors.guests}>
              <input id="r-guests" type="number" className="input" min="1" max="20" value={form.guests} onChange={(e) => set('guests', e.target.value)} />
            </Field>
          </div>

          <Field label="Time" htmlFor="r-time" error={errors.time}>
            <div id="r-time" role="group" aria-label="Available times">
              {slots === null ? <Skeleton height={96} /> : slots.length === 0 ? <p className="body-6 muted">No times are available for that date.</p> : (
                <div className="choice-grid">
                  {slots.map((s) => (
                    <button type="button" key={s.time} className="choice" aria-pressed={form.time === s.time} disabled={!s.available} onClick={() => { set('time', s.time); set('tableId', ''); }}>{formatTime(s.time)}</button>
                  ))}
                </div>
              )}
            </div>
          </Field>

          {form.time && (
            <Field label="Table" htmlFor="r-table" hint="Leave it on any table and we will pick the best fit.">
              <div id="r-table" className="choice-grid" role="group" aria-label="Tables">
                <button type="button" className="choice" aria-pressed={form.tableId === ''} onClick={() => set('tableId', '')}>Any table</button>
                {tables.map((t) => (
                  <button type="button" key={t.id} className="choice" disabled={!t.available} aria-pressed={String(form.tableId) === String(t.id)} onClick={() => set('tableId', t.id)}>
                    {t.name}<small>{t.available ? `Seats ${t.capacity}` : 'Taken'}</small>
                  </button>
                ))}
              </div>
            </Field>
          )}

          <div className="form-grid two">
            <Field label="Your name" htmlFor="r-name" error={errors.name}><input id="r-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Phone number" htmlFor="r-phone" error={errors.phone}><input id="r-phone" className="input" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Email address" htmlFor="r-email" error={errors.email} className="span-2"><input id="r-email" className="input" type="email" autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></Field>
            <Field label="Special request" htmlFor="r-note" hint="Optional. Birthdays, high chairs, allergies." className="span-2"><textarea id="r-note" className="textarea" maxLength={400} value={form.specialRequest} onChange={(e) => set('specialRequest', e.target.value)} /></Field>
          </div>
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Booking' : 'Book this table'}</button>
        </div>

        <aside className="card-flat stack-2 sticky">
          <h2 className="title-1 row"><Clock size={20} /> Good to know</h2>
          <ul className="body-6 muted stack-1">
            <li>We are open {formatTime(settings.opening_time)} to {formatTime(settings.closing_time)} every day.</li>
            <li>Bookings stay pending until the cafe confirms them.</li>
            <li>Cancel online until {settings.cancel_cutoff_hours} hours before your time.</li>
            <li>{user ? 'This booking will appear in your account.' : <>Sign in first to see this booking in your account. <Link className="text-link" to="/login?next=/reserve">Sign in</Link></>}</li>
          </ul>
        </aside>
      </form>
    </div>
  );
}
