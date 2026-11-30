import { useState } from 'react';
import { Receipt } from '@phosphor-icons/react';
import { EmptyState, LoadError, Modal, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDateTime, label, money, ORDER_STEPS } from '../../utils/format.js';

const STATUSES = [...ORDER_STEPS, 'cancelled'];

export default function OrdersAdmin() {
  usePageMeta('Orders');
  const [filter, setFilter] = useState('');
  const { data, setData, loading, error, reload } = useFetch(`/admin/orders${filter ? `?status=${filter}` : ''}`, 'admin');
  const [open, setOpen] = useState(null);
  const [reject, setReject] = useState(null);
  const [note, setNote] = useState('');
  const toast = useToast();

  const replace = (o) => { setData((list) => list.map((x) => (x.id === o.id ? o : x))); if (open && open.id === o.id) setOpen(o); };
  const setStatus = async (o, status, text) => {
    try { replace(await api.patch(`/admin/orders/${o.id}/status`, { status, note: text }, 'admin')); toast(`${o.code} is now ${status}`); }
    catch (err) { toast(err.message, 'error'); }
  };
  const setPayment = async (o, paymentStatus) => {
    try { replace(await api.patch(`/admin/orders/${o.id}/payment`, { paymentStatus }, 'admin')); toast(`${o.code} marked ${paymentStatus}`); }
    catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Orders</h1><p className="body-6 muted">Accept, reject and move orders through the kitchen.</p></div>
      <div className="toolbar">
        <select className="select" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <button className="btn btn-secondary" onClick={reload}>Refresh</button>
      </div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={Receipt} title="No orders here" text="New orders will appear as customers place them." /> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{data.map((o) => (
            <tr key={o.id}>
              <td className="body-4">{o.code}<div className="caption-5 muted">{formatDateTime(o.created_at)}</div></td>
              <td>{o.customer_name}<div className="caption-5 muted">{o.customer_phone} · {label(o.order_type)}{o.pickup_time ? ` at ${o.pickup_time}` : ''}</div></td>
              <td>{o.items.map((i) => `${i.quantity} × ${i.name}`).join(', ')}{o.notes && <div className="caption-5 muted">Note: {o.notes}</div>}</td>
              <td className="nums">{money(o.total)}</td>
              <td><StatusBadge status={o.payment_status} /><div className="caption-5 muted">{label(o.payment_method)}</div></td>
              <td><StatusBadge status={o.status} /></td>
              <td>
                {o.status === 'pending' ? (
                  <div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}><button className="btn btn-primary btn-sm" onClick={() => setStatus(o, 'confirmed')}>Accept</button><button className="btn btn-danger btn-sm" onClick={() => { setReject(o); setNote(''); }}>Reject</button></div>
                ) : <button className="btn btn-secondary btn-sm" onClick={() => setOpen(o)}>Manage</button>}
              </td>
            </tr>))}</tbody>
        </table></div>
      )}

      {open && (
        <Modal title={`Order ${open.code}`} onClose={() => setOpen(null)}>
          <div className="stack-3">
            <div className="row"><StatusBadge status={open.status} /><StatusBadge status={open.payment_status} /></div>
            <div className="field"><span className="label">Update status</span>
              <div className="choice-grid">{STATUSES.map((s) => <button key={s} className="choice" aria-pressed={open.status === s} onClick={() => setStatus(open, s)}>{label(s)}</button>)}</div></div>
            <div className="field"><span className="label">Payment collected at the cafe</span>
              <div className="choice-grid">{['unpaid', 'paid', 'refunded'].map((s) => <button key={s} className="choice" aria-pressed={open.payment_status === s} onClick={() => setPayment(open, s)}>{label(s)}</button>)}</div></div>
            <ul className="body-6 stack-1">{open.items.map((i) => <li key={i.id} className="sum-row"><span>{i.quantity} × {i.name}</span><span className="nums">{money(i.price * i.quantity)}</span></li>)}{open.discount > 0 && <li className="sum-row"><span>Promo {open.promo_code}</span><span className="nums">-{money(open.discount)}</span></li>}{open.tip > 0 && <li className="sum-row"><span>Tip</span><span className="nums">{money(open.tip)}</span></li>}<li className="sum-row sum-total"><span>Total</span><span className="nums">{money(open.total)}</span></li></ul>
            {open.admin_note && <p className="notice">Customer note shown: {open.admin_note}</p>}
          </div>
        </Modal>
      )}
      {reject && (
        <Modal title={`Reject ${reject.code}`} onClose={() => setReject(null)}>
          <div className="stack-2">
            <p className="body-6 muted">The order is cancelled and the customer sees your reason.</p>
            <div className="field"><label htmlFor="rj">Reason</label><textarea id="rj" className="textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example, we have run out of cheesecake." /></div>
            <div className="row"><button className="btn btn-danger" onClick={() => { setStatus(reject, 'cancelled', note); setReject(null); }}>Reject order</button><button className="btn btn-ghost" onClick={() => setReject(null)}>Keep order</button></div>
          </div>
        </Modal>
      )}
    </div>
  );
}
