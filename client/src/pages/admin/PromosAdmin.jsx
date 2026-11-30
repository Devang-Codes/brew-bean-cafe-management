import { useState } from 'react';
import { Tag, Trash } from '@phosphor-icons/react';
import { EmptyState, Field, LoadError, SkeletonRows } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate } from '../../utils/format.js';

export default function PromosAdmin() {
  usePageMeta('Promo codes');
  const { data, loading, error, reload } = useFetch('/admin/promos', 'admin');
  const toast = useToast();
  const [form, setForm] = useState({ code: '', percentOff: '10' });
  const [errors, setErrors] = useState({});
  const add = async (e) => {
    e.preventDefault(); setErrors({});
    try { await api.post('/admin/promos', form, 'admin'); toast('Promo code created'); setForm({ code: '', percentOff: '10' }); reload(); }
    catch (err) { setErrors(err.fields || { code: err.message }); }
  };
  const toggle = async (p) => { try { await api.patch(`/admin/promos/${p.id}`, { isActive: !p.is_active }, 'admin'); reload(); } catch (err) { toast(err.message, 'error'); } };
  const remove = async (p) => { if (!window.confirm(`Delete ${p.code}?`)) return; try { await api.del(`/admin/promos/${p.id}`, 'admin'); reload(); } catch (err) { toast(err.message, 'error'); } };
  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Promo codes</h1><p className="body-6 muted">Customers enter these in their cart. The discount applies to the items total before tax.</p></div>
      <form className="card row" style={{ alignItems: 'flex-start', gap: 'var(--s-200)' }} onSubmit={add} noValidate>
        <Field label="Code" htmlFor="pc-code" error={errors.code}><input id="pc-code" className="input" placeholder="SUMMER15" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></Field>
        <Field label="Percent off" htmlFor="pc-pct" error={errors.percentOff}><input id="pc-pct" className="input" inputMode="numeric" value={form.percentOff} onChange={(e) => setForm({ ...form, percentOff: e.target.value })} /></Field>
        <div style={{ alignSelf: 'flex-end' }}><button className="btn btn-primary">Create code</button></div>
      </form>
      {loading ? <SkeletonRows rows={2} /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={Tag} title="No promo codes" text="Create one above and share it with your customers." /> : (
        <div className="table-wrap"><table className="table"><thead><tr><th>Code</th><th>Discount</th><th>Created</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.map((p) => (
            <tr key={p.id}><td className="body-4">{p.code}</td><td>{p.percent_off}%</td><td>{formatDate(p.created_at.slice(0, 10))}</td>
              <td><span className={`badge ${p.is_active ? 'good' : 'bad'}`}>{p.is_active ? 'Active' : 'Off'}</span></td>
              <td><div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}><button className="btn btn-secondary btn-sm" onClick={() => toggle(p)}>{p.is_active ? 'Turn off' : 'Turn on'}</button><button className="btn btn-danger btn-sm" onClick={() => remove(p)}><Trash size={16} /></button></div></td></tr>))}</tbody></table></div>
      )}
    </div>
  );
}
