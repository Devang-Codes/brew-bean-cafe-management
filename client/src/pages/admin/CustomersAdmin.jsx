import { useState } from 'react';
import { Users } from '@phosphor-icons/react';
import { EmptyState, LoadError, SkeletonRows } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { formatDate, money } from '../../utils/format.js';

export default function CustomersAdmin() {
  usePageMeta('Customers');
  const { data, loading, error, reload } = useFetch('/admin/customers', 'admin');
  const [q, setQ] = useState('');
  const rows = data ? data.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Customers</h1><p className="body-6 muted">Registered accounts and their activity. Spend counts completed orders.</p></div>
      <div className="toolbar"><input className="input" type="search" placeholder="Search name, email or phone" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : rows.length === 0 ? <EmptyState icon={Users} title="No customers found" text="Accounts appear here after people sign up on the website." /> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Bookings</th></tr></thead>
          <tbody>{rows.map((c) => <tr key={c.id}><td className="body-4">{c.name}</td><td>{c.email}</td><td>{c.phone || 'Not given'}</td><td>{formatDate(c.created_at.slice(0, 10))}</td><td>{c.order_count}</td><td className="nums">{money(c.total_spent)}</td><td>{c.reservation_count}</td></tr>)}</tbody>
        </table></div>
      )}
    </div>
  );
}
