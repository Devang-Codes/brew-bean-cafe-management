const jwt = require('jsonwebtoken');
const db = require('../database/db');
const { HttpError } = require('../utils/validate');

function readUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    // Role is always re-checked against the database, never trusted from the token alone.
    const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(payload.id);
    return user && user.role === payload.role ? user : null;
  } catch {
    return null;
  }
}

const optionalAuth = (req, res, next) => {
  req.user = readUser(req);
  next();
};

const requireCustomer = (req, res, next) => {
  const user = readUser(req);
  if (!user || user.role !== 'customer') throw new HttpError(401, 'Please sign in to continue.');
  req.user = user;
  next();
};

const requireAdmin = (req, res, next) => {
  const user = readUser(req);
  if (!user) throw new HttpError(401, 'Admin sign in required.');
  if (user.role !== 'admin') throw new HttpError(403, 'This area is for cafe staff only.');
  req.user = user;
  next();
};

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });

module.exports = { optionalAuth, requireCustomer, requireAdmin, signToken };
