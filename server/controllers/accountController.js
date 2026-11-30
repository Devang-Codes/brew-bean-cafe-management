const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { HttpError, clean, isPhone, fail, passwordProblem } = require('../utils/validate');

exports.update = (req, res) => {
  const name = clean(req.body.name, 60);
  const phone = clean(req.body.phone, 20);
  const errors = {};
  if (name.length < 2) errors.name = 'Enter your full name.';
  if (phone && !isPhone(phone)) errors.phone = 'Enter a valid phone number.';
  if (Object.keys(errors).length) fail(errors);
  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone, req.user.id);
  res.json({ user: db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.user.id) });
};

exports.changePassword = (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(String(currentPassword || ''), row.password_hash)) {
    throw new HttpError(400, 'Your current password is incorrect.', { currentPassword: 'This does not match your current password.' });
  }
  const problem = passwordProblem(newPassword);
  if (problem) fail({ newPassword: problem });
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 10), req.user.id);
  res.json({ message: 'Password updated.' });
};

exports.myReviews = (req, res) => {
  res.json(db.prepare('SELECT id, rating, comment, status, created_at FROM reviews WHERE user_id = ? ORDER BY id DESC').all(req.user.id));
};
