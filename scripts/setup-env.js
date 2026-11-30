// Creates .env from .env.example and fills in a random JWT secret. Safe to run more than once.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const target = path.join(root, '.env');
if (fs.existsSync(target)) {
  console.log('.env already exists. Leaving it unchanged.');
  process.exit(0);
}
let text = fs.readFileSync(path.join(root, '.env.example'), 'utf8');
text = text.replace('replace_with_a_long_random_secret', crypto.randomBytes(48).toString('hex'));
fs.writeFileSync(target, text);
console.log('Created .env with a new random JWT secret.');
console.log('Admin sign in: admin@brewandbean.example / change_this_secure_password');
console.log('Open .env and change ADMIN_PASSWORD before sharing or deploying this project.');
