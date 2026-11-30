const svc = require('../services/reservationService');
const db = require('../database/db');
const { clean, isEmail, isPhone, fail, toInt, HttpError } = require('../utils/validate');

const guestsParam = (v) => {
  const n = toInt(v);
  return n >= 1 && n <= 20 ? n : 2;
};

exports.slots = (req, res) => res.json(svc.getSlots(req.query.date, guestsParam(req.query.guests)));
exports.availability = (req, res) =>
  res.json(svc.getAvailability(req.query.date, req.query.time, guestsParam(req.query.guests)));
exports.rules = (req, res) => {
  const c = svc.config();
  res.json({ durationMinutes: c.duration, advanceDays: c.advanceDays, cutoffHours: c.cutoffHours });
};

exports.create = (req, res) => {
  const b = req.body;
  const input = {
    name: clean(b.name, 60),
    email: clean(b.email, 120),
    phone: clean(b.phone, 20),
    date: clean(b.date, 10),
    time: clean(b.time, 5),
    guests: toInt(b.guests),
    tableId: b.tableId ? toInt(b.tableId) : null,
    specialRequest: clean(b.specialRequest, 400)
  };
  const errors = {};
  if (input.name.length < 2) errors.name = 'Enter your name.';
  if (!isEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (!isPhone(input.phone)) errors.phone = 'Enter a valid phone number.';
  if (!(input.guests >= 1 && input.guests <= 20)) errors.guests = 'Choose between 1 and 20 guests.';
  if (!input.date) errors.date = 'Choose a date.';
  if (!input.time) errors.time = 'Choose a time.';
  if (Object.keys(errors).length) fail(errors);
  res.status(201).json(svc.book(input, req.user && req.user.role === 'customer' ? req.user.id : null));
};

exports.mine = (req, res) => {
  const rows = db.prepare('SELECT * FROM reservations WHERE user_id = ? ORDER BY date DESC, time DESC').all(req.user.id);
  res.json(rows.map((r) => ({ ...svc.serialize(r), can_cancel: svc.canCancel(r) })));
};

exports.cancelMine = (req, res) => {
  const r = db.prepare('SELECT * FROM reservations WHERE id = ? AND user_id = ?').get(Number(req.params.id), req.user.id);
  if (!r) throw new HttpError(404, 'Reservation not found.');
  if (!svc.canCancel(r)) throw new HttpError(409, 'This booking can no longer be cancelled online. Please call the cafe.');
  db.prepare("UPDATE reservations SET status = 'cancelled' WHERE id = ?").run(r.id);
  res.json({ ...svc.serialize({ ...r, status: 'cancelled' }), can_cancel: false });
};
