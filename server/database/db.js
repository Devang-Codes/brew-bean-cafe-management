const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const rootDir = path.resolve(__dirname, '..', '..');
const configured = process.env.DATABASE_PATH || './server/database/cafe.sqlite';
const dbPath = path.isAbsolute(configured) ? configured : path.resolve(rootDir, configured);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

// Upgrade databases created by version 1 (they lack the tip, discount and pickup time columns).
const orderColumns = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
[
  ['discount', 'INTEGER NOT NULL DEFAULT 0'],
  ['tip', 'INTEGER NOT NULL DEFAULT 0'],
  ['promo_code', "TEXT NOT NULL DEFAULT ''"],
  ['pickup_time', "TEXT NOT NULL DEFAULT ''"]
].forEach(([name, def]) => {
  if (!orderColumns.includes(name)) db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${def}`);
});

module.exports = db;
module.exports.dbPath = dbPath;
