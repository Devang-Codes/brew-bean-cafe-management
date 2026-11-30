const db = require('../database/db');
const settingsService = require('./settingsService');
const { HttpError } = require('../utils/validate');
const { orderCode } = require('../utils/format');

function withItems(order) {
  if (!order) return order;
  const items = db.prepare('SELECT id, menu_item_id, name, price, quantity FROM order_items WHERE order_id = ?').all(order.id);
  return { ...order, code: orderCode(order.id), items };
}

function create(user, input) {
  const gst = Number(settingsService.getAll().gst_percent) || 0;
  const tx = db.transaction(() => {
    let subtotal = 0;
    const lines = input.items.map((line) => {
      const item = db.prepare('SELECT id, name, price, is_available FROM menu_items WHERE id = ?').get(line.menuItemId);
      if (!item) throw new HttpError(400, 'One of the items in your cart no longer exists. Please refresh your cart.');
      if (!item.is_available) throw new HttpError(409, `${item.name} is not available right now. Remove it and try again.`);
      subtotal += item.price * line.quantity;
      return { item, quantity: line.quantity };
    });
    let discount = 0;
    let promoCode = '';
    if (input.promoCode) {
      const promo = db.prepare('SELECT code, percent_off FROM promo_codes WHERE code = ? AND is_active = 1').get(input.promoCode);
      if (!promo) throw new HttpError(400, 'That promo code is not valid.', { promoCode: 'That promo code is not valid.' });
      discount = Math.floor((subtotal * promo.percent_off) / 100);
      promoCode = promo.code;
    }
    const taxable = subtotal - discount;
    const tax = Math.round((taxable * gst) / 100);
    const tip = input.tip || 0;
    const total = taxable + tax + tip;
    const info = db
      .prepare(
        `INSERT INTO orders (user_id, customer_name, customer_phone, customer_email, order_type, notes,
                             subtotal, tax, total, payment_method, discount, tip, promo_code, pickup_time)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(user.id, input.name, input.phone, user.email, input.orderType, input.notes, subtotal, tax, total,
        input.paymentMethod, discount, tip, promoCode, input.pickupTime || '');
    const add = db.prepare('INSERT INTO order_items (order_id, menu_item_id, name, price, quantity) VALUES (?, ?, ?, ?, ?)');
    lines.forEach(({ item, quantity }) => add.run(info.lastInsertRowid, item.id, item.name, item.price, quantity));
    return db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
  });
  return withItems(tx());
}

module.exports = { create, withItems };
