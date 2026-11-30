import { useState } from 'react';
import { CalendarBlank } from '@phosphor-icons/react';
import { EmptyState, LoadError, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate, formatTime, label } from '../../utils/format.js';

export default function ReservationsAdmin() {
  usePageMeta('Reservations');
  const [filter, setFilter] = useState('');
  const { data, setData, loading, error, reload } = useFetch(`/admin/reservations${filter ? `?status=${filter}` : ''}`, 'admin');
  const toast = useToast();
  const setStatus = async (r, status) => {
    try { const x = await api.patch(`/admin/reservations/${r.id}/status`, { status }, 'admin'); setData((l) => l.map((y) => (y.id === r.id ? x : y))); toast(`${r.code} is now ${status}`); }
    catch (err) { toast(err.message, 'error'); }
  };
  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Reservations</h1><p className="body-6 muted">Pending and confirmed bookings hold their table. Cancelled or rejected bookings free it.</p></div>
      <div className="toolbar">
        <select className="select" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>{['pending', 'confirmed', 'completed', 'rejected', 'cancelled'].map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
      </div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={CalendarBlank} title="No reservations here" text="Bookings from the website will show up in this list." /> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Booking</th><th>Guest</th><th>When</th><th>Table</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.map((r) => (
            <tr key={r.id}>
              <td className="body-4">{r.code}</td>
              <td>{r.name}<div className="caption-5 muted">{r.phone} · {r.email}</div>{r.special_request && <div className="caption-5 muted">Request: {r.special_request}</div>}</td>
              <td>{formatDate(r.date)}<div className="caption-5 muted">{formatTime(r.time)} · {r.guests} guests</div></td>
              <td>{r.table_name || 'None'}</td>
              <td><StatusBadge status={r.status} /></td>
              <td><div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}>
                {r.status === 'pending' && <><button className="btn btn-primary btn-sm" onClick={() => setStatus(r, 'confirmed')}>Confirm</button><button className="btn btn-danger btn-sm" onClick={() => setStatus(r, 'rejected')}>Reject</button></>}
                {r.status === 'confirmed' && <><button className="btn btn-secondary btn-sm" onClick={() => setStatus(r, 'completed')}>Mark seated</button><button className="btn btn-danger btn-sm" onClick={() => setStatus(r, 'cancelled')}>Cancel</button></>}
              </div></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </div>
  );
}
