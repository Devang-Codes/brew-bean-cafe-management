const db = require('../database/db');

function getAll() {
  const out = {};
  for (const row of db.prepare('SELECT key, value FROM settings').all()) out[row.key] = row.value;
  return out;
}

const hidden = ['sample_reviews_seeded', 'sample_promo_seeded'];
function getPublic() {
  const all = getAll();
  hidden.forEach((k) => delete all[k]);
  return all;
}

module.exports = { getAll, getPublic };
