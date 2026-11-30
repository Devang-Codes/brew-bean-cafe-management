import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, CurrencyInr, Eye, ForkKnife, Gauge, GridFour, MagnifyingGlass, Plus, Receipt, SealCheck, ShoppingBag, Star, Table, Tag, TrendUp, Users, CalendarBlank, ChatCircleText } from '@phosphor-icons/react';
import { LoadError, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { formatDate, formatTime, label, money, timeOnly } from '../../utils/format.js';

const G = (a, b) => ({ '--g1': a, '--g2': b });
const purple = G('#667eea', '#764ba2'), green = G('#10b981', '#059669'), amber = G('#f59e0b', '#d97706'), red = G('#ef4444', '#dc2626'), blue = G('#3b82f6', '#2563eb');

const Stat = ({ icon: Icon, title, value }) => (
  <div className="stat"><span className="row caption-1 muted"><Icon size={18} /> {title}</span><span className="stat-value">{value}</span></div>
);

export default function Dashboard() {
  usePageMeta('Admin dashboard');
  const { data, loading, error, reload } = useFetch('/admin/dashboard', 'admin');
  const [q, setQ] = useState('');
  if (loading) return <SkeletonRows rows={4} height={120} />;
  if (error) return <LoadError message={error} onRetry={reload} />;
  const t = data.totals;
  const today = data.today;
  const occupied = data.tableStatus.filter((x) => x.status === 'occupied').length;
  const openTables = data.tableStatus.filter((x) => x.status !== 'closed').length;
  const maxRev = Math.max(1, ...data.revenueByDay.map((d) => d.revenue));
  const maxPop = Math.max(1, ...data.popularItems.map((p) => p.quantity));
  const totalOrders = Math.max(1, t.orders);
  const orders = data.recentOrders.filter((o) => `${o.code} ${o.customer_name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="stack-4">
      <div className="stack-1">
        <h1 className="dash-title"><Gauge size={36} /> Dashboard</h1>
        <p className="body-6 muted">Welcome back! Here is what is happening at your cafe today. Revenue counts completed orders only.</p>
      </div>

      <div className="gcards">
        <div className="gcard" style={purple}><div className="gcard-head"><span>Total revenue</span><CurrencyInr size={24} /></div><span className="gcard-value">{money(t.revenue)}</span><span className="gcard-sub"><TrendUp size={16} /> {money(today.revenue)} completed today</span></div>
        <div className="gcard" style={green}><div className="gcard-head"><span>Total orders</span><ShoppingBag size={24} /></div><span className="gcard-value">{t.orders}</span><span className="gcard-sub"><Receipt size={16} /> {today.orders} today, {today.yesterdayOrders} yesterday</span></div>
        <div className="gcard" style={amber}><div className="gcard-head"><span>Active orders</span><Clock size={24} /></div><span className="gcard-value">{today.activeOrders}</span><span className="gcard-sub"><SealCheck size={16} /> {t.pendingOrders} waiting for acceptance</span></div>
        <div className="gcard" style={red}><div className="gcard-head"><span>Tables status</span><GridFour size={24} /></div><span className="gcard-value">{occupied}/{openTables}</span>
          <div className="meter" role="img" aria-label={`${occupied} of ${openTables} tables occupied`}><i style={{ width: `${openTables ? (occupied / openTables) * 100 : 0}%` }} /></div></div>
      </div>

      <div className="grid grid-4" style={{ gap: 'var(--s-200)' }}>
        <Stat icon={SealCheck} title="Completed orders" value={t.completedOrders} />
        <Stat icon={Users} title="Customers" value={t.customers} />
        <Stat icon={CalendarBlank} title="Today's reservations" value={t.todaysReservations} />
        <Stat icon={ChatCircleText} title="Unread messages" value={t.unreadMessages} />
      </div>

      <section className="stack-2">
        <h2 className="heading-5">Quick Actions</h2>
        <div className="qa-grid">
          <Link className="qa" style={purple} to="/admin/menu?new=1"><Plus size={18} /> Add Menu Item</Link>
          <Link className="qa dark" to="/admin/orders"><Receipt size={18} /> Manage Orders</Link>
          <Link className="qa" style={blue} to="/admin/reservations"><CalendarBlank size={18} /> Reservations</Link>
          <Link className="qa" style={amber} to="/admin/tables"><Table size={18} /> Manage Tables</Link>
          <Link className="qa dark" to="/admin/promos"><Tag size={18} /> Promo Codes</Link>
          <Link className="qa" style={green} to="/admin/reviews"><Star size={18} /> Reviews ({t.pendingReviews})</Link>
        </div>
      </section>

      <div className="dash-main">
        <section className="panel">
          <div className="panel-head"><h2><Clock size={26} /> Recent Orders</h2><Link to="/admin/orders" className="btn btn-secondary btn-sm">View All <ArrowRight size={16} /></Link></div>
          <div className="search"><MagnifyingGlass size={18} /><input className="input" type="search" placeholder="Search in this table..." aria-label="Search recent orders" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <div className="table-wrap"><table className="table"><thead><tr><th>Order</th><th>Type</th><th>Customer</th><th>Amount</th><th>Status</th><th>Time</th><th>Actions</th></tr></thead><tbody>
            {orders.length === 0 && <tr><td colSpan="7" className="muted">No orders to show.</td></tr>}
            {orders.map((o) => <tr key={o.id}><td className="body-4">{o.code}</td><td><span className="badge">{label(o.order_type)}</span></td><td>{o.customer_name}</td><td className="nums body-4">{money(o.total)}</td><td><StatusBadge status={o.status} /></td><td className="nums muted">{timeOnly(o.created_at)}</td><td><Link to="/admin/orders" className="eye-btn" aria-label={`Open order ${o.code}`}><Eye size={18} /></Link></td></tr>)}
          </tbody></table></div>
        </section>

        <section className="panel">
          <div className="panel-head"><h2 className="small"><GridFour size={22} /> Table Status</h2><span className="pill-count">{data.tableStatus.length} tables</span></div>
          <div className="tbl-grid">
            {data.tableStatus.map((x) => (
              <div key={x.id} className={`tbl ${x.status}`}><strong>{x.name}</strong><span className={`badge ${x.status === 'available' ? 'good' : x.status === 'occupied' ? 'bad' : x.status === 'reserved' ? 'warn' : ''}`}>{label(x.status)}</span></div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-2">
        <section className="panel" style={{ padding: 'var(--s-300)' }}>
          <h2 className="heading-6" style={{ marginBottom: 'var(--s-200)' }}>Revenue, last 7 days</h2>
          <div className="bars" role="img" aria-label="Revenue per day for the last seven days">
            {data.revenueByDay.map((d) => (
              <div className="bar" key={d.date}><span className="caption-5 muted nums">{d.revenue ? money(d.revenue) : ''}</span><i style={{ height: `${Math.round((d.revenue / maxRev) * 100)}%` }} /><span className="caption-5 muted">{new Date(`${d.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}</span></div>
            ))}
          </div>
        </section>
        <section className="panel" style={{ padding: 'var(--s-300)' }}>
          <h2 className="heading-6" style={{ marginBottom: 'var(--s-200)' }}>Order status</h2>
          <div className="stack-2">{data.statusDistribution.map((s) => (
            <div key={s.status} className="stack-1"><div className="row-between body-5"><span>{label(s.status)}</span><span className="nums">{s.count}</span></div><div className="meter"><i style={{ width: `${(s.count / totalOrders) * 100}%` }} /></div></div>
          ))}</div>
        </section>
      </div>

      <div className="grid grid-2">
        <section className="panel" style={{ padding: 'var(--s-300)' }}>
          <h2 className="heading-6" style={{ marginBottom: 'var(--s-200)' }}><ForkKnife size={20} style={{ display: 'inline', verticalAlign: 'middle' }} /> Popular menu items</h2>
          {data.popularItems.length === 0 ? <p className="body-6 muted">Popular items appear once orders come in.</p> : (
            <div className="stack-2">{data.popularItems.map((p) => (
              <div key={p.name} className="stack-1"><div className="row-between body-5"><span>{p.name}</span><span className="nums">{p.quantity} sold</span></div><div className="meter"><i style={{ width: `${(p.quantity / maxPop) * 100}%` }} /></div></div>
            ))}</div>
          )}
        </section>
        <section className="panel">
          <div className="panel-head"><h2 style={{ fontSize: '1.125rem', lineHeight: '1.75rem' }}><CalendarBlank size={22} /> Recent reservations</h2></div>
          <div className="table-wrap"><table className="table"><thead><tr><th>Booking</th><th>Guest</th><th>When</th><th>Status</th></tr></thead><tbody>
            {data.recentReservations.length === 0 && <tr><td colSpan="4" className="muted">No reservations yet.</td></tr>}
            {data.recentReservations.map((r) => <tr key={r.id}><td className="body-4">{r.code}<div className="caption-5 muted">{r.table_name}</div></td><td>{r.name}<div className="caption-5 muted">{r.guests} guests</div></td><td>{formatDate(r.date)}<div className="caption-5 muted">{formatTime(r.time)}</div></td><td><StatusBadge status={r.status} /></td></tr>)}
          </tbody></table></div>
        </section>
      </div>
    </div>
  );
}
