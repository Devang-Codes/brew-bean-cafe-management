export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const parse = (value) => {
  if (!value) return null;
  // SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? new Date(`${value.replace(' ', 'T')}Z`) : new Date(`${value}T00:00:00`);
};
export const formatDate = (value) => {
  const d = parse(value);
  return d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
};
export const formatDateTime = (value) => {
  const d = parse(value);
  return d ? d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
};
export const formatTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`;
};
export const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const ORDER_STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'completed'];
export const label = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ') : '');
export const tone = (status) =>
  ({ pending: 'warn', confirmed: 'info', preparing: 'info', ready: 'good', completed: 'good', cancelled: 'bad', rejected: 'bad',
     approved: 'good', unpaid: 'warn', paid: 'good', refunded: 'bad' })[status] || '';

export const timeOnly = (value) => {
  if (!value) return '';
  const d = new Date(`${value.replace(' ', 'T')}Z`);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
};
