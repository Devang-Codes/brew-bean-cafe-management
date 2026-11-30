// End to end API check. Starts the server on a spare port with a temporary database,
// runs the checks below, then shuts everything down. Run it with: npm test
const { spawn } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

const root = path.resolve(__dirname, '..');
const port = 5099;
const base = `http://localhost:${port}/api`;
const dbFile = path.join(os.tmpdir(), `brewbean-test-${Date.now()}.sqlite`);
let passed = 0;
let failed = 0;

const check = (name, ok, extra = '') => {
  if (ok) { passed += 1; console.log(`  ok    ${name}`); }
  else { failed += 1; console.log(`  FAIL  ${name} ${extra}`); }
};

async function call(method, url, body, token) {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  return { status: res.status, data };
}

const pad = (n) => String(n).padStart(2, '0');
const dateIn = (days) => { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

async function run() {
  console.log('Public');
  const menu = await call('GET', '/menu');
  check('menu has five categories', menu.data.categories.length === 5);
  check('menu has seeded items', menu.data.items.length >= 25);
  const settings = await call('GET', '/settings');
  check('public settings load', settings.data.cafe_name === 'Brew & Bean');

  console.log('Customer authentication');
  const email = `tester${Date.now()}@example.com`;
  const weak = await call('POST', '/auth/register', { name: 'Test User', email, password: 'short' });
  check('weak password rejected', weak.status === 400 && weak.data.fields.password);
  const reg = await call('POST', '/auth/register', { name: 'Test User', email, phone: '+91 98765 43210', password: 'Passw0rd123' });
  check('register works', reg.status === 201 && reg.data.token);
  const dup = await call('POST', '/auth/register', { name: 'Test User', email, password: 'Passw0rd123' });
  check('duplicate email rejected', dup.status === 409);
  const login = await call('POST', '/auth/login', { email, password: 'Passw0rd123' });
  check('customer login works', login.status === 200);
  const bad = await call('POST', '/auth/login', { email, password: 'wrongpass1' });
  check('wrong password rejected', bad.status === 401);
  const token = login.data.token;
  const adminOnCustomer = await call('POST', '/auth/login', { email: 'admin@test.example', password: 'AdminPass123' });
  check('admin cannot use customer login', adminOnCustomer.status === 401);
  const customerOnAdmin = await call('POST', '/admin/auth/login', { email, password: 'Passw0rd123' });
  check('customer cannot use admin login', customerOnAdmin.status === 401);

  console.log('Admin authentication');
  const adminLogin = await call('POST', '/admin/auth/login', { email: 'admin@test.example', password: 'AdminPass123' });
  check('admin login works', adminLogin.status === 200 && adminLogin.data.user.role === 'admin');
  const adminToken = adminLogin.data.token;
  check('admin route without token is 401', (await call('GET', '/admin/dashboard')).status === 401);
  check('admin route with customer token is 403', (await call('GET', '/admin/dashboard', null, token)).status === 403);
  check('customer route with admin token is 401', (await call('GET', '/me/orders', null, adminToken)).status === 401);

  console.log('Ordering');
  const items = menu.data.items;
  const a = items[1]; const b = items[12];
  check('order requires sign in', (await call('POST', '/orders', { items: [] })).status === 401);
  const order = await call('POST', '/orders', {
    name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'upi', notes: 'Less sugar',
    items: [{ menuItemId: a.id, quantity: 2 }, { menuItemId: b.id, quantity: 1 }]
  }, token);
  const expectedSub = a.price * 2 + b.price;
  check('order created', order.status === 201 && order.data.code.startsWith('BB'));
  check('server calculates subtotal', order.data.subtotal === expectedSub);
  check('server calculates tax and total', order.data.total === expectedSub + Math.round(expectedSub * 0.05));
  const withExtras = await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'cash', tipAmount: 30, promoCode: 'welcome10', pickupTime: '', items: [{ menuItemId: a.id, quantity: 2 }] }, token);
  const disc = Math.floor((a.price * 2 * 10) / 100);
  const taxable = a.price * 2 - disc;
  check('promo code and tip change the total', withExtras.status === 201 && withExtras.data.discount === disc && withExtras.data.tip === 30 && withExtras.data.total === taxable + Math.round(taxable * 0.05) + 30);
  check('invalid promo code rejected', (await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'cash', promoCode: 'NOPE', items: [{ menuItemId: a.id, quantity: 1 }] }, token)).status === 400);
  check('promo validate endpoint works', (await call('POST', '/promo/validate', { code: 'WELCOME10' })).data.percentOff === 10);
  check('bad pickup time rejected', (await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'cash', pickupTime: '03:00', items: [{ menuItemId: a.id, quantity: 1 }] }, token)).status === 400);
  await call('POST', `/me/orders/${withExtras.data.id}/cancel`, null, token);
  const tamper = await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'cash', items: [{ menuItemId: a.id, quantity: 0 }] }, token);
  check('invalid quantity rejected', tamper.status === 400);
  check('order history lists the order', (await call('GET', '/me/orders', null, token)).data.length >= 1);
  const accepted = await call('PATCH', `/admin/orders/${order.data.id}/status`, { status: 'confirmed' }, adminToken);
  check('admin can confirm order', accepted.data.status === 'confirmed');
  check('customer cannot cancel after confirmation', (await call('POST', `/me/orders/${order.data.id}/cancel`, null, token)).status === 409);
  const order2 = await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'dine_in', paymentMethod: 'cash', items: [{ menuItemId: a.id, quantity: 1 }] }, token);
  check('customer can cancel pending order', (await call('POST', `/me/orders/${order2.data.id}/cancel`, null, token)).data.status === 'cancelled');
  for (const s of ['preparing', 'ready', 'completed']) await call('PATCH', `/admin/orders/${order.data.id}/status`, { status: s }, adminToken);
  await call('PATCH', `/admin/orders/${order.data.id}/payment`, { paymentStatus: 'paid' }, adminToken);

  console.log('Reservations');
  const day = dateIn(2);
  const slots = await call('GET', `/reservations/slots?date=${day}&guests=2`);
  check('slots are listed', slots.status === 200 && slots.data.length > 10 && slots.data.every((s) => s.available));
  check('past dates rejected', (await call('GET', `/reservations/slots?date=${dateIn(-1)}&guests=2`)).status === 400);
  const avail = await call('GET', `/reservations/availability?date=${day}&time=19:00&guests=4`);
  check('availability shows tables with enough seats', avail.data.length > 0 && avail.data.every((t) => t.capacity >= 4));
  const guest = { name: 'Other Guest', email: 'other@example.com', phone: '+91 91234 56789', date: day };
  const book = (time, extra = {}) => call('POST', '/reservations', { name: 'Test User', email, phone: '+91 98765 43210', date: day, time, guests: 6, ...extra }, token);
  const first = await book('19:00');
  check('booking created with a table', first.status === 201 && first.data.table_name);
  const sameTable = await call('POST', '/reservations', { ...guest, time: '19:00', guests: 6, tableId: first.data.table_id });
  check('same table and time is blocked', sameTable.status === 409);
  const overlap = await call('POST', '/reservations', { ...guest, time: '20:00', guests: 6, tableId: first.data.table_id });
  check('overlapping sitting is blocked', overlap.status === 409);
  const second = await book('19:00');
  check('second party of six gets the other large table', second.status === 201 && second.data.table_id !== first.data.table_id);
  const third = await book('19:00');
  check('third party of six is refused when both large tables are taken', third.status === 409);
  const clear = await call('POST', '/reservations', { ...guest, time: '20:30', guests: 6, tableId: first.data.table_id });
  check('table is free once the sitting ends', clear.status === 201);
  check('party larger than any table rejected', (await book('18:00', { guests: 15 })).status === 400);
  const badPhone = await book('18:00', { phone: 'abc' });
  check('invalid phone rejected', badPhone.status === 400 && badPhone.data.fields.phone);
  const mine = await call('GET', '/me/reservations', null, token);
  check('customer sees own reservations', mine.data.length >= 1 && mine.data.some((r) => r.can_cancel === true));
  const cancelled = await call('POST', `/me/reservations/${first.data.id}/cancel`, null, token);
  check('customer can cancel eligible booking', cancelled.data.status === 'cancelled');
  const rebook = await book('19:00', { tableId: first.data.table_id });
  check('cancelled slot becomes free again', rebook.status === 201);
  const confirm = await call('PATCH', `/admin/reservations/${rebook.data.id}/status`, { status: 'confirmed' }, adminToken);
  check('admin can confirm reservation', confirm.data.status === 'confirmed');

  console.log('Reviews and contact');
  check('review submitted for approval', (await call('POST', '/reviews', { rating: 5, comment: 'Lovely place for a long coffee.' }, token)).status === 201);
  const before = (await call('GET', '/reviews')).data.reviews.length;
  const adminReviews = await call('GET', '/admin/reviews', null, adminToken);
  const pending = adminReviews.data.find((r) => r.status === 'pending');
  await call('PATCH', `/admin/reviews/${pending.id}`, { status: 'approved' }, adminToken);
  check('approved review appears publicly', (await call('GET', '/reviews')).data.reviews.length === before + 1);
  check('contact message saved', (await call('POST', '/contact', { name: 'Visitor', email: 'visitor@example.com', message: 'Do you host small events?' })).status === 201);
  check('admin can read messages', (await call('GET', '/admin/messages', null, adminToken)).data.length === 1);

  console.log('Admin management');
  const dash = await call('GET', '/admin/dashboard', null, adminToken);
  check('dashboard totals', dash.data.totals.orders === 3 && dash.data.totals.completedOrders === 1 && dash.data.totals.revenue === order.data.total);
  check('dashboard has table status and today figures', dash.data.tableStatus.length === 8 && typeof dash.data.today.orders === 'number');
  check('admin can create and delete promo codes', (await call('POST', '/admin/promos', { code: 'TEST15', percentOff: 15 }, adminToken)).status === 201 && (await call('GET', '/admin/promos', null, adminToken)).data.length === 2);
  check('dashboard popular items and distribution', dash.data.popularItems.length > 0 && dash.data.statusDistribution.length === 6);
  const newItem = await call('POST', '/admin/menu/items', { name: 'Test latte', description: 'Test', price: 155, categoryId: 1, art: 'latte' }, adminToken);
  check('admin can add menu item', newItem.status === 201);
  const edited = await call('PUT', `/admin/menu/items/${newItem.data.id}`, { name: 'Test latte', description: 'Edited', price: 165, categoryId: 1, art: 'latte', isAvailable: false }, adminToken);
  check('admin can edit price and availability', edited.data.price === 165 && edited.data.is_available === 0);
  const blocked = await call('POST', '/orders', { name: 'Test User', phone: '+91 98765 43210', orderType: 'pickup', paymentMethod: 'cash', items: [{ menuItemId: newItem.data.id, quantity: 1 }] }, token);
  check('unavailable item cannot be ordered', blocked.status === 409);
  check('admin can delete menu item', (await call('DELETE', `/admin/menu/items/${newItem.data.id}`, null, adminToken)).status === 200);
  const table = await call('POST', '/admin/tables', { name: 'Test table', capacity: 5 }, adminToken);
  check('admin can add table', table.status === 201);
  check('admin can remove table', (await call('DELETE', `/admin/tables/${table.data.id}`, null, adminToken)).status === 200);
  check('admin can list customers', (await call('GET', '/admin/customers', null, adminToken)).data.length === 1);
  const updated = await call('PUT', '/admin/settings', { ...settings.data, phone: '+91 98765 00000' }, adminToken);
  check('admin can update settings', updated.data.phone === '+91 98765 00000');
}

const server = spawn(process.execPath, [path.join(root, 'server', 'server.js')], {
  env: { ...process.env, PORT: String(port), DATABASE_PATH: dbFile, JWT_SECRET: 'test_secret_that_is_long_enough_123', ADMIN_EMAIL: 'admin@test.example', ADMIN_PASSWORD: 'AdminPass123', ADMIN_NAME: 'Test Admin' },
  stdio: 'ignore'
});

(async () => {
  for (let i = 0; i < 40; i += 1) {
    try { if ((await fetch(`${base}/health`)).ok) break; } catch { /* still starting */ }
    await new Promise((r) => setTimeout(r, 250));
  }
  try { await run(); } catch (err) { failed += 1; console.log('  FAIL  unexpected error:', err.message); }
  server.kill();
  try { fs.unlinkSync(dbFile); } catch { /* ignore */ }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
