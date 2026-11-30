import { useState } from 'react';
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { Field, FormError, LoadError, Modal, SkeletonRows } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';

function TableForm({ table, onSaved, onClose }) {
  const toast = useToast();
  const [f, setF] = useState(table);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const submit = async (e) => {
    e.preventDefault(); setFormError(''); setErrors({});
    try {
      const body = { name: f.name, capacity: Number(f.capacity), isActive: f.isActive };
      if (f.id) await api.put(`/admin/tables/${f.id}`, body, 'admin'); else await api.post('/admin/tables', body, 'admin');
      toast('Table saved'); onSaved();
    } catch (err) { setErrors(err.fields || {}); setFormError(err.fields ? '' : err.message); }
  };
  return (
    <form className="stack-2" onSubmit={submit} noValidate>
      <FormError message={formError} />
      <Field label="Table name" htmlFor="t-name" error={errors.name}><input id="t-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Seats" htmlFor="t-cap" error={errors.capacity}><input id="t-cap" type="number" min="1" max="20" className="input" value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></Field>
      <label className="check-row"><input type="checkbox" checked={f.isActive} onChange={(e) => setF({ ...f, isActive: e.target.checked })} /> Open for booking</label>
      <div className="row"><button className="btn btn-primary">Save table</button><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
    </form>
  );
}

export default function TablesAdmin() {
  usePageMeta('Tables');
  const { data, loading, error, reload } = useFetch('/admin/tables', 'admin');
  const toast = useToast();
  const [edit, setEdit] = useState(null);
  const remove = async (t) => {
    if (!window.confirm(`Remove ${t.name}?`)) return;
    try { await api.del(`/admin/tables/${t.id}`, 'admin'); toast('Table removed'); reload(); } catch (err) { toast(err.message, 'error'); }
  };
  return (
    <div className="stack-3">
      <div className="row-between"><div className="stack-1"><h1 className="heading-4">Tables</h1><p className="body-6 muted">Seating capacity decides which tables customers can book.</p></div>
        <button className="btn btn-primary" onClick={() => setEdit({ name: '', capacity: 2, isActive: true })}><Plus size={18} weight="bold" /> Add table</button></div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Table</th><th>Seats</th><th>Booking</th><th>Upcoming bookings</th><th>Actions</th></tr></thead>
          <tbody>{data.map((t) => (
            <tr key={t.id}><td className="body-4">{t.name}</td><td>{t.capacity}</td><td><span className={`badge ${t.is_active ? 'good' : 'bad'}`}>{t.is_active ? 'Open' : 'Closed'}</span></td><td>{t.upcoming}</td>
              <td><div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}><button className="btn btn-secondary btn-sm" onClick={() => setEdit({ id: t.id, name: t.name, capacity: t.capacity, isActive: Boolean(t.is_active) })}><PencilSimple size={16} /> Edit</button><button className="btn btn-danger btn-sm" onClick={() => remove(t)}><Trash size={16} /></button></div></td></tr>))}</tbody>
        </table></div>
      )}
      {edit && <Modal title={edit.id ? 'Edit table' : 'Add table'} onClose={() => setEdit(null)}><TableForm table={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} /></Modal>}
    </div>
  );
}
