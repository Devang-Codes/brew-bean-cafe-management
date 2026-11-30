const db = require('../database/db');
const orderService = require('../services/orderService');
const { HttpError, clean, isPhone, isTime, fail, toInt } = require('../utils/validate');
const reservationService = require('../services/reservationService');
const { toMinutes, todayString } = require('../utils/format');

exports.create = (req, res) => {
  const b = req.body;
  const name = clean(b.name, 60);
  const phone = clean(b.phone, 20);
  const notes = clean(b.notes, 300);
  const orderType = ['pickup', 'dine_in'].includes(b.orderType) ? b.orderType : null;
  const paymentMethod = ['cash', 'upi', 'card'].includes(b.paymentMethod) ? b.paymentMethod : null;
  const promoCode = clean(b.promoCode, 20).toUpperCase();
  const tip = b.tipAmount === undefined || b.tipAmount === '' ? 0 : toInt(b.tipAmount);
  const pickupTime = clean(b.pickupTime, 5);
  const errors = {};
  if (!(tip >= 0 && tip <= 5000)) errors.tipAmount = 'Enter a tip between 0 and 5000 rupees.';
  if (pickupTime) {
    const c = reservationService.config();
    const now = new Date();
    const minutes = isTime(pickupTime) ? toMinutes(pickupTime) : -1;
    if (minutes < 0) errors.pickupTime = 'Choose a valid time.';
    else if (minutes < c.open || minutes > c.close - 15) errors.pickupTime = 'That time is outside our opening hours.';
    else if (minutes < now.getHours() * 60 + now.getMinutes()) errors.pickupTime = 'That time has already passed today.';
  }
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!isPhone(phone)) errors.phone = 'Enter a valid phone number.';
  if (!orderType) errors.orderType = 'Choose pickup or dine in.';
  if (!paymentMethod) errors.paymentMethod = 'Choose how you will pay at the cafe.';
  const rawItems = Array.isArray(b.items) ? b.items : [];
  if (!rawItems.length) errors.items = 'Your cart is empty.';
  if (rawItems.length > 40) errors.items = 'That is too many different items for one order.';
  const items = rawItems.map((i) => ({ menuItemId: toInt(i.menuItemId), quantity: toInt(i.quantity) }));
  if (items.some((i) => !(i.menuItemId > 0) || !(i.quantity >= 1 && i.quantity <= 20))) errors.items = 'Each item needs a quantity from 1 to 20.';
  if (Object.keys(errors).length) fail(errors);
  res.status(201).json(orderService.create(req.user, { name, phone, notes, orderType, paymentMethod, items, promoCode, tip, pickupTime }));
};

exports.validatePromo = (req, res) => {
  const code = clean(req.body.code, 20).toUpperCase();
  const promo = code && db.prepare('SELECT code, percent_off FROM promo_codes WHERE code = ? AND is_active = 1').get(code);
  if (!promo) throw new HttpError(400, 'That promo code is not valid.');
  res.json({ code: promo.code, percentOff: promo.percent_off });
};

exports.mine = (req, res) => {
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id);
  res.json(rows.map(orderService.withItems));
};

exports.getMine = (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Order not found.');
  res.json(orderService.withItems(row));
};

exports.cancelMine = (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!row) throw new HttpError(404, 'Order not found.');
  if (row.status !== 'pending') throw new HttpError(409, 'The kitchen has already started on this order. Please call the cafe to change it.');
  db.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(row.id);
  res.json(orderService.withItems({ ...row, status: 'cancelled' }));
};
