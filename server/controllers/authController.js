const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { signToken } = require('../middleware/auth');
const { HttpError, clean, isEmail, isPhone, fail, passwordProblem } = require('../utils/validate');

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, created_at: u.created_at });

exports.register = (req, res) => {
  const name = clean(req.body.name, 60);
  const email = clean(req.body.email, 120).toLowerCase();
  const phone = clean(req.body.phone, 20);
  const password = req.body.password;
  const errors = {};
  if (name.length < 2) errors.name = 'Enter your full name.';
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (phone && !isPhone(phone)) errors.phone = 'Enter a valid phone number.';
  const pwProblem = passwordProblem(password);
  if (pwProblem) errors.password = pwProblem;
  if (Object.keys(errors).length) fail(errors);

  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    throw new HttpError(409, 'An account with this email already exists.', { email: 'This email is already registered. Try signing in.' });
  }
  const info = db
    .prepare("INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'customer')")
    .run(name, email, phone, bcrypt.hashSync(password, 10));
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
};

function login(role) {
  return (req, res) => {
    const email = clean(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!isEmail(email) || !password) fail({ email: !isEmail(email) ? 'Enter a valid email address.' : undefined, password: !password ? 'Enter your password.' : undefined });
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    const ok = user && user.role === role && bcrypt.compareSync(password, user.password_hash);
    if (!ok) throw new HttpError(401, 'The email or password is incorrect.');
    res.json({ token: signToken(user), user: publicUser(user) });
  };
}

exports.customerLogin = login('customer');
exports.adminLogin = login('admin');
exports.me = (req, res) => res.json({ user: publicUser(req.user) });
