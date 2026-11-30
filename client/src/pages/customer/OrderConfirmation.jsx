import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle } from '@phosphor-icons/react';
import { LoadError, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { formatDateTime, formatTime, label, money, ORDER_STEPS } from '../../utils/format.js';

export function OrderTimeline({ status }) {
  if (status === 'cancelled') return <p className="body-6" style={{ color: 'var(--bad)' }}>This order was cancelled.</p>;
  const at = ORDER_STEPS.indexOf(status);
  return (
    <ol className="timeline" aria-label="Order progress">
      {ORDER_STEPS.map((s, i) => <li key={s} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>{label(s)}</li>)}
    </ol>
  );
}

export default function OrderConfirmation() {
  usePageMeta('Order status');
  const { id } = useParams();
  const { state } = useLocation();
  const { data: o, loading, error, reload } = useFetch(`/me/orders/${id}`, 'customer');
  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      {loading ? <SkeletonRows rows={3} height={120} /> : error ? <LoadError message={error} onRetry={reload} /> : (
        <div className="card stack-3 measure" style={{ marginInline: 'auto' }}>
          {state && state.placed && <span className="confirm-icon"><CheckCircle size={36} weight="bold" /></span>}
          <div className="stack-1">
            <h1 className="heading-4">{state && state.placed ? 'Order placed' : `Order ${o.code}`}</h1>
            <p className="body-3 muted">{state && state.placed ? `Your order code is ${o.code}. The kitchen will confirm it shortly.` : `Placed ${formatDateTime(o.created_at)}`}</p>
          </div>
          <div className="row"><StatusBadge status={o.status} /><span className="badge">{label(o.order_type)}{o.pickup_time ? ` at ${formatTime(o.pickup_time)}` : ', as soon as possible'}</span><span className={`badge ${o.payment_status === 'paid' ? 'good' : 'warn'}`}>Payment {o.payment_status}</span></div>
          <OrderTimeline status={o.status} />
          <ul className="stack-1">{o.items.map((i) => <li className="sum-row" key={i.id}><span>{i.quantity} × {i.name}</span><span className="nums">{money(i.price * i.quantity)}</span></li>)}</ul>
          <hr className="divider" style={{ margin: 0 }} />
          <div><div className="sum-row"><span className="muted">Subtotal</span><span className="nums">{money(o.subtotal)}</span></div>{o.discount > 0 && <div className="sum-row"><span className="muted">Promo {o.promo_code}</span><span className="nums">-{money(o.discount)}</span></div>}<div className="sum-row"><span className="muted">Tax</span><span className="nums">{money(o.tax)}</span></div>{o.tip > 0 && <div className="sum-row"><span className="muted">Tip</span><span className="nums">{money(o.tip)}</span></div>}<div className="sum-row sum-total"><span>Total to pay at the cafe</span><span className="nums">{money(o.total)}</span></div></div>
          {o.admin_note && <p className="notice">Note from the cafe: {o.admin_note}</p>}
          <div className="row"><Link to="/account?tab=orders" className="btn btn-primary">View all orders</Link><Link to="/menu" className="btn btn-secondary">Order something else</Link></div>
        </div>
      )}
    </div>
  );
}
