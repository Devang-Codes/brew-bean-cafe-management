const db = require('../database/db');
const settingsService = require('./settingsService');
const { HttpError, fail, isDate, isTime } = require('../utils/validate');
const { toMinutes, fromMinutes, todayString, reservationCode } = require('../utils/format');

function config() {
  const s = settingsService.getAll();
  return {
    open: toMinutes(s.opening_time || '08:00'),
    close: toMinutes(s.closing_time || '22:00'),
    interval: Number(s.slot_interval) || 30,
    duration: Number(s.reservation_duration) || 90,
    advanceDays: Number(s.advance_booking_days) || 30,
    cutoffHours: Number(s.cancel_cutoff_hours) || 2
  };
}

function slotTimes(c) {
  const out = [];
  for (let t = c.open; t + c.duration <= c.close; t += c.interval) out.push(t);
  return out;
}

function nowParts() {
  const d = new Date();
  return { date: todayString(d), minutes: d.getHours() * 60 + d.getMinutes() };
}

function checkDate(date, c) {
  const now = nowParts();
  if (!isDate(date)) fail({ date: 'Choose a valid date.' });
  if (date < now.date) fail({ date: 'Choose today or a later date.' });
  const limit = new Date();
  limit.setDate(limit.getDate() + c.advanceDays);
  if (date > todayString(limit)) fail({ date: `Bookings open up to ${c.advanceDays} days ahead.` });
}

// A table is busy when another active booking starts less than one sitting length away.
function busyTableIds(date, minutes, c, ignoreId = 0) {
  const rows = db
    .prepare(
      `SELECT id, table_id, time FROM reservations
       WHERE date = ? AND status IN ('pending', 'confirmed') AND table_id IS NOT NULL AND id != ?`
    )
    .all(date, ignoreId);
  return new Set(
    rows.filter((r) => Math.abs(toMinutes(r.time) - minutes) < c.duration).map((r) => r.table_id)
  );
}

function tablesFor(date, time, guests) {
  const c = config();
  const busy = busyTableIds(date, toMinutes(time), c);
  return db
    .prepare('SELECT id, name, capacity FROM tables WHERE is_active = 1 AND capacity >= ? ORDER BY capacity, id')
    .all(guests)
    .map((t) => ({ ...t, available: !busy.has(t.id) }));
}

function getSlots(date, guests) {
  const c = config();
  checkDate(date, c);
  const now = nowParts();
  return slotTimes(c).map((t) => {
    const time = fromMinutes(t);
    const past = date === now.date && t <= now.minutes;
    const free = !past && tablesFor(date, time, guests).some((x) => x.available);
    return { time, available: free };
  });
}

function getAvailability(date, time, guests) {
  const c = config();
  checkDate(date, c);
  if (!isTime(time)) fail({ time: 'Choose a valid time.' });
  return tablesFor(date, time, guests);
}

function serialize(r) {
  if (!r) return r;
  const table = r.table_id ? db.prepare('SELECT name, capacity FROM tables WHERE id = ?').get(r.table_id) : null;
  return { ...r, code: reservationCode(r.id), table_name: table ? table.name : null };
}

function book(input, userId) {
  const c = config();
  checkDate(input.date, c);
  if (!isTime(input.time)) fail({ time: 'Choose a valid time.' });
  const minutes = toMinutes(input.time);
  const valid = slotTimes(c).includes(minutes);
  if (!valid) fail({ time: 'That time is outside our booking hours.' });
  const now = nowParts();
  if (input.date === now.date && minutes <= now.minutes) fail({ time: 'That time has already passed.' });

  const maxCap = db.prepare('SELECT MAX(capacity) AS m FROM tables WHERE is_active = 1').get().m || 0;
  if (input.guests > maxCap) fail({ guests: `We seat up to ${maxCap} guests at one table. Call us for larger groups.` });

  const tx = db.transaction(() => {
    const candidates = tablesFor(input.date, input.time, input.guests).filter((t) => t.available);
    let table;
    if (input.tableId) {
      table = candidates.find((t) => t.id === input.tableId);
      if (!table) throw new HttpError(409, 'That table was just taken. Please choose another table or time.');
    } else {
      table = candidates[0];
      if (!table) throw new HttpError(409, 'No table is free at that time. Please try another time.');
    }
    const info = db
      .prepare(
        `INSERT INTO reservations (user_id, table_id, name, email, phone, date, time, guests, special_request)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(userId || null, table.id, input.name, input.email, input.phone, input.date, input.time, input.guests, input.specialRequest);
    return db.prepare('SELECT * FROM reservations WHERE id = ?').get(info.lastInsertRowid);
  });
  return serialize(tx());
}

function canCancel(reservation) {
  if (!['pending', 'confirmed'].includes(reservation.status)) return false;
  const c = config();
  const start = new Date(`${reservation.date}T${reservation.time}:00`);
  return start.getTime() - Date.now() >= c.cutoffHours * 3600 * 1000;
}

module.exports = { getSlots, getAvailability, book, serialize, canCancel, config };
