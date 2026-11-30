const db = require('../database/db');
const orderService = require('../services/orderService');
const reservationService = require('../services/reservationService');
const { HttpError, clean, isEmail, isPhone, fail, toInt } = require('../utils/validate');
const { todayString } = require('../utils/format');

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];
const RESERVATION_STATUSES = ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'];
const found = (row, what) => {
  if (!row) throw new HttpError(404, `${what} not found.`);
  return row;
};

/* Dashboard */
exports.dashboard = (req, res) => {
  const one = (sql, ...p) => db.prepare(sql).get(...p);
  const today = todayString();
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(todayString(d));
  }
  const revenueByDay = days.map((date) => ({
    date,
    revenue: one("SELECT COALESCE(SUM(total), 0) AS v FROM orders WHERE status = 'completed' AND date(created_at, 'localtime') = ?", date).v
  }));
  const cfg = reservationService.config();
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const todaysBookings = db.prepare("SELECT table_id, time, status FROM reservations WHERE date = ? AND status IN ('pending', 'confirmed') AND table_id IS NOT NULL").all(today);
  const tableStatus = db.prepare('SELECT id, name, capacity, is_active FROM tables ORDER BY capacity, id').all().map((t) => {
    let status = t.is_active ? 'available' : 'closed';
    if (t.is_active) {
      const mine = todaysBookings.filter((r) => r.table_id === t.id);
      const m = (r) => Number(r.time.slice(0, 2)) * 60 + Number(r.time.slice(3));
      if (mine.some((r) => r.status === 'confirmed' && m(r) <= nowMin && nowMin < m(r) + cfg.duration)) status = 'occupied';
      else if (mine.some((r) => m(r) + cfg.duration > nowMin)) status = 'reserved';
    }
    return { id: t.id, name: t.name, capacity: t.capacity, status };
  });
  res.json({
    today: {
      orders: one("SELECT COUNT(*) AS v FROM orders WHERE date(created_at, 'localtime') = ?", today).v,
      yesterdayOrders: one("SELECT COUNT(*) AS v FROM orders WHERE date(created_at, 'localtime') = ?", days[5]).v,
      revenue: one("SELECT COALESCE(SUM(total), 0) AS v FROM orders WHERE status = 'completed' AND date(created_at, 'localtime') = ?", today).v,
      activeOrders: one("SELECT COUNT(*) AS v FROM orders WHERE status IN ('pending', 'confirmed', 'preparing', 'ready')").v
    },
    tableStatus,
    totals: {
      revenue: one("SELECT COALESCE(SUM(total), 0) AS v FROM orders WHERE status = 'completed'").v,
      orders: one('SELECT COUNT(*) AS v FROM orders').v,
      pendingOrders: one("SELECT COUNT(*) AS v FROM orders WHERE status = 'pending'").v,
      completedOrders: one("SELECT COUNT(*) AS v FROM orders WHERE status = 'completed'").v,
      customers: one("SELECT COUNT(*) AS v FROM users WHERE role = 'customer'").v,
      todaysReservations: one("SELECT COUNT(*) AS v FROM reservations WHERE date = ? AND status IN ('pending', 'confirmed')", today).v,
      unreadMessages: one('SELECT COUNT(*) AS v FROM messages WHERE is_read = 0').v,
      pendingReviews: one("SELECT COUNT(*) AS v FROM reviews WHERE status = 'pending'").v
    },
    popularItems: db
      .prepare(
        `SELECT oi.name, SUM(oi.quantity) AS quantity FROM order_items oi
         JOIN orders o ON o.id = oi.order_id WHERE o.status != 'cancelled'
         GROUP BY oi.name ORDER BY quantity DESC, oi.name LIMIT 5`
      )
      .all(),
    statusDistribution: ORDER_STATUSES.map((status) => ({
      status,
      count: one('SELECT COUNT(*) AS v FROM orders WHERE status = ?', status).v
    })),
    revenueByDay,
    recentOrders: db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6').all().map(orderService.withItems),
    recentReservations: db.prepare('SELECT * FROM reservations ORDER BY id DESC LIMIT 6').all().map(reservationService.serialize)
  });
};

/* Menu */
function readItem(b) {
  const name = clean(b.name, 80);
  const description = clean(b.description, 300);
  const price = toInt(b.price);
  const categoryId = toInt(b.categoryId);
  const art = clean(b.art, 30) || 'espresso';
  const imageUrl = clean(b.imageUrl, 500);
  const errors = {};
  if (name.length < 2) errors.name = 'Enter an item name.';
  if (!(price >= 0 && price <= 100000)) errors.price = 'Enter a whole number price in rupees.';
  if (!db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId)) errors.categoryId = 'Choose a category.';
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) errors.imageUrl = 'Use a full link starting with http or https.';
  if (Object.keys(errors).length) fail(errors);
  return { name, description, price, categoryId, art, imageUrl, available: b.isAvailable === false ? 0 : 1, featured: b.isFeatured ? 1 : 0, veg: b.isVeg === false ? 0 : 1 };
}

exports.menuList = (req, res) => {
  res.json({
    categories: db
      .prepare('SELECT c.*, (SELECT COUNT(*) FROM menu_items m WHERE m.category_id = c.id) AS item_count FROM categories c ORDER BY sort_order, id')
      .all(),
    items: db
      .prepare('SELECT m.*, c.name AS category FROM menu_items m JOIN categories c ON c.id = m.category_id ORDER BY c.sort_order, m.id')
      .all()
  });
};
exports.itemCreate = (req, res) => {
  const i = readItem(req.body);
  const info = db
    .prepare('INSERT INTO menu_items (category_id, name, description, price, art, image_url, is_available, is_featured, is_veg) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(i.categoryId, i.name, i.description, i.price, i.art, i.imageUrl, i.available, i.featured, i.veg);
  res.status(201).json(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(info.lastInsertRowid));
};
exports.itemUpdate = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM menu_items WHERE id = ?').get(id), 'Menu item');
  const i = readItem(req.body);
  db.prepare('UPDATE menu_items SET category_id=?, name=?, description=?, price=?, art=?, image_url=?, is_available=?, is_featured=?, is_veg=? WHERE id=?')
    .run(i.categoryId, i.name, i.description, i.price, i.art, i.imageUrl, i.available, i.featured, i.veg, id);
  res.json(db.prepare('SELECT * FROM menu_items WHERE id = ?').get(id));
};
exports.itemDelete = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM menu_items WHERE id = ?').get(id), 'Menu item');
  db.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
  res.json({ ok: true });
};
exports.itemAvailability = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM menu_items WHERE id = ?').get(id), 'Menu item');
  db.prepare('UPDATE menu_items SET is_available = ? WHERE id = ?').run(req.body.isAvailable ? 1 : 0, id);
  res.json({ ok: true });
};

/* Categories */
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function readCategory(b, id = 0) {
  const name = clean(b.name, 40);
  if (name.length < 2) fail({ name: 'Enter a category name.' });
  if (db.prepare('SELECT id FROM categories WHERE lower(name) = lower(?) AND id != ?').get(name, id)) fail({ name: 'A category with this name already exists.' });
  return { name, slug: slugify(name) || `category-${Date.now()}`, sort: toInt(b.sortOrder) || 0 };
}
exports.categoryCreate = (req, res) => {
  const c = readCategory(req.body);
  const info = db.prepare('INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)').run(c.name, c.slug, c.sort);
  res.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid));
};
exports.categoryUpdate = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM categories WHERE id = ?').get(id), 'Category');
  const c = readCategory(req.body, id);
  db.prepare('UPDATE categories SET name = ?, slug = ?, sort_order = ? WHERE id = ?').run(c.name, c.slug, c.sort, id);
  res.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
};
exports.categoryDelete = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM categories WHERE id = ?').get(id), 'Category');
  if (db.prepare('SELECT COUNT(*) AS n FROM menu_items WHERE category_id = ?').get(id).n) {
    throw new HttpError(409, 'Move or delete the items in this category first.');
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ ok: true });
};

/* Orders */
exports.orders = (req, res) => {
  const status = ORDER_STATUSES.includes(req.query.status) ? req.query.status : null;
  const rows = status
    ? db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(rows.map(orderService.withItems));
};
exports.orderStatus = (req, res) => {
  const id = Number(req.params.id);
  const order = found(db.prepare('SELECT * FROM orders WHERE id = ?').get(id), 'Order');
  const status = req.body.status;
  if (!ORDER_STATUSES.includes(status)) fail({ status: 'Choose a valid status.' });
  const note = clean(req.body.note, 300);
  let paymentStatus = order.payment_status;
  if (status === 'cancelled' && paymentStatus === 'paid') paymentStatus = 'refunded';
  db.prepare("UPDATE orders SET status = ?, admin_note = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?")
    .run(status, note || order.admin_note, paymentStatus, id);
  res.json(orderService.withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)));
};
exports.orderPayment = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM orders WHERE id = ?').get(id), 'Order');
  if (!['unpaid', 'paid', 'refunded'].includes(req.body.paymentStatus)) fail({ paymentStatus: 'Choose a valid payment status.' });
  db.prepare("UPDATE orders SET payment_status = ?, updated_at = datetime('now') WHERE id = ?").run(req.body.paymentStatus, id);
  res.json(orderService.withItems(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)));
};

/* Reservations */
exports.reservations = (req, res) => {
  const status = RESERVATION_STATUSES.includes(req.query.status) ? req.query.status : null;
  const rows = status
    ? db.prepare('SELECT * FROM reservations WHERE status = ? ORDER BY date DESC, time DESC').all(status)
    : db.prepare('SELECT * FROM reservations ORDER BY date DESC, time DESC').all();
  res.json(rows.map(reservationService.serialize));
};
exports.reservationStatus = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM reservations WHERE id = ?').get(id), 'Reservation');
  if (!RESERVATION_STATUSES.includes(req.body.status)) fail({ status: 'Choose a valid status.' });
  db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(req.body.status, id);
  res.json(reservationService.serialize(db.prepare('SELECT * FROM reservations WHERE id = ?').get(id)));
};

/* Tables */
function readTable(b, id = 0) {
  const name = clean(b.name, 40);
  const capacity = toInt(b.capacity);
  const errors = {};
  if (name.length < 1) errors.name = 'Enter a table name.';
  else if (db.prepare('SELECT id FROM tables WHERE lower(name) = lower(?) AND id != ?').get(name, id)) errors.name = 'A table with this name already exists.';
  if (!(capacity >= 1 && capacity <= 20)) errors.capacity = 'Seats must be between 1 and 20.';
  if (Object.keys(errors).length) fail(errors);
  return { name, capacity, active: b.isActive === false ? 0 : 1 };
}
exports.tables = (req, res) => {
  const today = todayString();
  res.json(
    db.prepare('SELECT * FROM tables ORDER BY capacity, id').all().map((t) => ({
      ...t,
      upcoming: db.prepare("SELECT COUNT(*) AS n FROM reservations WHERE table_id = ? AND date >= ? AND status IN ('pending','confirmed')").get(t.id, today).n
    }))
  );
};
exports.tableCreate = (req, res) => {
  const t = readTable(req.body);
  const info = db.prepare('INSERT INTO tables (name, capacity, is_active) VALUES (?, ?, ?)').run(t.name, t.capacity, t.active);
  res.status(201).json(db.prepare('SELECT * FROM tables WHERE id = ?').get(info.lastInsertRowid));
};
exports.tableUpdate = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM tables WHERE id = ?').get(id), 'Table');
  const t = readTable(req.body, id);
  db.prepare('UPDATE tables SET name = ?, capacity = ?, is_active = ? WHERE id = ?').run(t.name, t.capacity, t.active, id);
  res.json(db.prepare('SELECT * FROM tables WHERE id = ?').get(id));
};
exports.tableDelete = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM tables WHERE id = ?').get(id), 'Table');
  const upcoming = db.prepare("SELECT COUNT(*) AS n FROM reservations WHERE table_id = ? AND date >= ? AND status IN ('pending','confirmed')").get(id, todayString()).n;
  if (upcoming) throw new HttpError(409, 'This table has upcoming bookings. Cancel or move them first, or mark the table inactive.');
  db.prepare('DELETE FROM tables WHERE id = ?').run(id);
  res.json({ ok: true });
};

/* Customers */
exports.customers = (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT u.id, u.name, u.email, u.phone, u.created_at,
                (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
                (SELECT COALESCE(SUM(total), 0) FROM orders o WHERE o.user_id = u.id AND o.status = 'completed') AS total_spent,
                (SELECT COUNT(*) FROM reservations r WHERE r.user_id = u.id) AS reservation_count
         FROM users u WHERE u.role = 'customer' ORDER BY u.id DESC`
      )
      .all()
  );
};

/* Reviews */
exports.reviews = (req, res) => res.json(db.prepare('SELECT * FROM reviews ORDER BY (status = \'pending\') DESC, id DESC').all());
exports.reviewStatus = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM reviews WHERE id = ?').get(id), 'Review');
  if (!['pending', 'approved', 'rejected'].includes(req.body.status)) fail({ status: 'Choose a valid status.' });
  db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(req.body.status, id);
  res.json({ ok: true });
};
exports.reviewDelete = (req, res) => {
  db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
};

/* Messages */
exports.messages = (req, res) => res.json(db.prepare('SELECT * FROM messages ORDER BY id DESC').all());
exports.messageRead = (req, res) => {
  db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(req.body.isRead === false ? 0 : 1, Number(req.params.id));
  res.json({ ok: true });
};
exports.messageDelete = (req, res) => {
  db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
};

/* Settings */
const SETTING_KEYS = ['cafe_name', 'tagline', 'about_story', 'phone', 'email', 'address', 'opening_time', 'closing_time',
  'slot_interval', 'reservation_duration', 'advance_booking_days', 'cancel_cutoff_hours', 'gst_percent', 'instagram', 'facebook', 'x'];
exports.settings = (req, res) => res.json(require('../services/settingsService').getPublic());
exports.settingsUpdate = (req, res) => {
  const b = req.body;
  const errors = {};
  const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (clean(b.cafe_name, 60).length < 2) errors.cafe_name = 'Enter the cafe name.';
  if (b.email && !isEmail(b.email)) errors.email = 'Enter a valid email address.';
  if (b.phone && !isPhone(b.phone)) errors.phone = 'Enter a valid phone number.';
  if (!timeRe.test(b.opening_time || '')) errors.opening_time = 'Use the format HH:MM, for example 08:00.';
  if (!timeRe.test(b.closing_time || '')) errors.closing_time = 'Use the format HH:MM, for example 22:00.';
  if (!errors.opening_time && !errors.closing_time && b.opening_time >= b.closing_time) errors.closing_time = 'Closing time must be after opening time.';
  const num = (k, min, max, label) => { const n = toInt(b[k]); if (!(n >= min && n <= max)) errors[k] = `${label} must be between ${min} and ${max}.`; };
  num('slot_interval', 15, 120, 'Slot interval');
  num('reservation_duration', 30, 300, 'Sitting length');
  num('advance_booking_days', 1, 180, 'Advance booking window');
  num('cancel_cutoff_hours', 0, 72, 'Cancellation cutoff');
  num('gst_percent', 0, 40, 'Tax percent');
  if (Object.keys(errors).length) fail(errors);
  const save = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  db.transaction(() => SETTING_KEYS.forEach((k) => save.run(k, clean(String(b[k] ?? ''), k === 'about_story' ? 1200 : 200))))();
  res.json(require('../services/settingsService').getPublic());
};

/* Promo codes */
exports.promos = (req, res) => res.json(db.prepare('SELECT * FROM promo_codes ORDER BY id DESC').all());
exports.promoCreate = (req, res) => {
  const code = clean(req.body.code, 20).toUpperCase();
  const percent = toInt(req.body.percentOff);
  const errors = {};
  if (!/^[A-Z0-9]{3,20}$/.test(code)) errors.code = 'Use 3 to 20 letters or numbers, with no spaces.';
  else if (db.prepare('SELECT id FROM promo_codes WHERE code = ?').get(code)) errors.code = 'This code already exists.';
  if (!(percent >= 1 && percent <= 100)) errors.percentOff = 'Enter a discount from 1 to 100 percent.';
  if (Object.keys(errors).length) fail(errors);
  const info = db.prepare('INSERT INTO promo_codes (code, percent_off) VALUES (?, ?)').run(code, percent);
  res.status(201).json(db.prepare('SELECT * FROM promo_codes WHERE id = ?').get(info.lastInsertRowid));
};
exports.promoToggle = (req, res) => {
  const id = Number(req.params.id);
  found(db.prepare('SELECT id FROM promo_codes WHERE id = ?').get(id), 'Promo code');
  db.prepare('UPDATE promo_codes SET is_active = ? WHERE id = ?').run(req.body.isActive ? 1 : 0, id);
  res.json({ ok: true });
};
exports.promoDelete = (req, res) => {
  db.prepare('DELETE FROM promo_codes WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
};
