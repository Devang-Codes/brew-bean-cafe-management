import { useEffect, useState } from 'react';
import { Field, FormError, LoadError, SkeletonRows } from '../../components/ui.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';

export default function SettingsAdmin() {
  usePageMeta('Settings');
  const { data, loading, error, reload } = useFetch('/admin/settings', 'admin');
  const { refresh } = useSettings();
  const toast = useToast();
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  useEffect(() => { if (data) setF(data); }, [data]);
  if (loading || !f) return error ? <LoadError message={error} onRetry={reload} /> : <SkeletonRows />;
  const bind = (k) => ({ id: `s-${k}`, className: 'input', value: f[k] || '', onChange: (e) => setF({ ...f, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setFormError(''); setErrors({});
    try { await api.put('/admin/settings', f, 'admin'); await refresh(); toast('Settings saved'); }
    catch (err) { setErrors(err.fields || {}); setFormError(err.message); }
  };
  const F = ({ k, label, hint, ...rest }) => <Field label={label} htmlFor={`s-${k}`} error={errors[k]} hint={hint}><input {...bind(k)} {...rest} /></Field>;

  return (
    <form className="stack-3" onSubmit={submit} noValidate>
      <div className="stack-1"><h1 className="heading-4">Settings</h1><p className="body-6 muted">Cafe details shown on the website and the rules used by orders and bookings.</p></div>
      <FormError message={formError} />
      <section className="card stack-2"><h2 className="heading-6">Cafe information</h2>
        <div className="form-grid two">
          <F k="cafe_name" label="Cafe name" /><F k="tagline" label="Tagline" />
          <Field label="Our story" htmlFor="s-about_story" className="span-2"><textarea id="s-about_story" className="textarea" maxLength={1200} value={f.about_story || ''} onChange={(e) => setF({ ...f, about_story: e.target.value })} /></Field>
          <F k="phone" label="Phone" type="tel" /><F k="email" label="Email" type="email" />
          <Field label="Address" htmlFor="s-address" className="span-2"><input {...bind('address')} /></Field>
          <F k="instagram" label="Instagram link" /><F k="facebook" label="Facebook link" /><F k="x" label="X link" />
        </div></section>
      <section className="card stack-2"><h2 className="heading-6">Business rules</h2>
        <div className="form-grid two">
          <F k="opening_time" label="Opening time" hint="24 hour format, for example 08:00" /><F k="closing_time" label="Closing time" hint="24 hour format, for example 22:00" />
          <F k="slot_interval" label="Minutes between booking times" /><F k="reservation_duration" label="Minutes a table is held per booking" />
          <F k="advance_booking_days" label="Days ahead customers can book" /><F k="cancel_cutoff_hours" label="Hours before a booking when cancelling stops" />
          <F k="gst_percent" label="Tax percent added to orders" />
        </div></section>
      <div><button className="btn btn-primary btn-lg">Save settings</button></div>
    </form>
  );
}
