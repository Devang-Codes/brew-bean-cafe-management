const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const secret = process.env.JWT_SECRET || '';
if (secret.length < 16 || secret.startsWith('replace_with')) {
  console.error('\nJWT_SECRET is missing or still the placeholder. Run "npm run setup" or edit the .env file in the project root.\n');
  process.exit(1);
}

const db = require('./database/db');
const { seedIfEmpty, ensureAdmin } = require('./database/seed');
const app = require('./app');

seedIfEmpty(db);
ensureAdmin(db, {
  name: process.env.ADMIN_NAME,
  email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  password: process.env.ADMIN_PASSWORD
});

const port = Number(process.env.PORT) || 5000;
app.listen(port, () => {
  console.log(`Brew & Bean API listening on http://localhost:${port}`);
  console.log(`Database file: ${db.dbPath}`);
});
