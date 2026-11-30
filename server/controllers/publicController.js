const db = require('../database/db');
const settingsService = require('../services/settingsService');
const { clean, isEmail, isPhone, fail, toInt } = require('../utils/validate');

exports.settings = (req, res) => res.json(settingsService.getPublic());

exports.menu = (req, res) => {
  const categories = db.prepare('SELECT id, name, slug, sort_order FROM categories ORDER BY sort_order, id').all();
  const items = db
    .prepare(
      `SELECT m.id, m.category_id, c.name AS category, m.name, m.description, m.price, m.art, m.image_url,
              m.is_available, m.is_featured, m.is_veg,
              COALESCE((SELECT SUM(oi.quantity) FROM order_items oi JOIN orders o ON o.id = oi.order_id
                        WHERE oi.menu_item_id = m.id AND o.status != 'cancelled'), 0) AS sold
       FROM menu_items m JOIN categories c ON c.id = m.category_id
       ORDER BY c.sort_order, m.id`
    )
    .all();
  res.json({ categories, items });
};

exports.reviews = (req, res) => {
  const reviews = db
    .prepare("SELECT id, name, rating, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY id DESC LIMIT 60")
    .all();
  const stats = db.prepare("SELECT COUNT(*) AS count, ROUND(AVG(rating), 1) AS average FROM reviews WHERE status = 'approved'").get();
  res.json({ reviews, stats });
};

exports.createReview = (req, res) => {
  const rating = toInt(req.body.rating);
  const comment = clean(req.body.comment, 600);
  const errors = {};
  if (!(rating >= 1 && rating <= 5)) errors.rating = 'Choose a rating from 1 to 5.';
  if (comment.length < 10) errors.comment = 'Write at least 10 characters.';
  if (Object.keys(errors).length) fail(errors);
  db.prepare("INSERT INTO reviews (user_id, name, rating, comment, status) VALUES (?, ?, ?, ?, 'pending')").run(
    req.user.id, req.user.name, rating, comment
  );
  res.status(201).json({ message: 'Thanks for your review. It will appear after our team approves it.' });
};

exports.contact = (req, res) => {
  const name = clean(req.body.name, 60);
  const email = clean(req.body.email, 120);
  const phone = clean(req.body.phone, 20);
  const subject = clean(req.body.subject, 100);
  const message = clean(req.body.message, 1500);
  const errors = {};
  if (name.length < 2) errors.name = 'Enter your name.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (phone && !isPhone(phone)) errors.phone = 'Enter a valid phone number.';
  if (message.length < 10) errors.message = 'Write at least 10 characters.';
  if (Object.keys(errors).length) fail(errors);
  db.prepare('INSERT INTO messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)').run(name, email, phone, subject, message);
  res.status(201).json({ message: 'Message sent. We usually reply within one working day.' });
};
