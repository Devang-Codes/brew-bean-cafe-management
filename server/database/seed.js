const bcrypt = require('bcryptjs');

const categories = ['Coffee', 'Beverages', 'Desserts', 'Fast food', 'Special dishes'];

// [category, name, description, price in rupees, art key, vegetarian, featured]
const items = [
  ['Coffee', 'Espresso', 'A double shot pulled over a medium roast blend, with a thick golden crema.', 129, 'espresso', 1, 0],
  ['Coffee', 'Cappuccino', 'Equal parts espresso, steamed milk and a dense foam cap, dusted with cocoa.', 169, 'cappuccino', 1, 1],
  ['Coffee', 'Flat white', 'Two ristretto shots under a thin layer of velvety microfoam.', 189, 'latte', 1, 0],
  ['Coffee', 'Caffe latte', 'Smooth and milky, finished with a simple milk art pattern.', 179, 'latte', 1, 0],
  ['Coffee', 'Mocha', 'Espresso, dark chocolate sauce and steamed milk, topped with whipped cream.', 209, 'mocha', 1, 0],
  ['Coffee', 'Cold brew', 'Steeped for sixteen hours and served over large ice cubes.', 199, 'coldcoffee', 1, 1],

  ['Beverages', 'Masala chai', 'Assam tea simmered with ginger, cardamom and whole milk.', 99, 'tea', 1, 0],
  ['Beverages', 'Iced lemon tea', 'Black tea shaken with lemon, mint and a little jaggery syrup.', 119, 'icedtea', 1, 0],
  ['Beverages', 'Fresh orange juice', 'Pressed to order from Nagpur oranges, no added sugar.', 149, 'juice', 1, 0],
  ['Beverages', 'Mango smoothie', 'Alphonso pulp blended with yogurt and a pinch of cardamom.', 179, 'smoothie', 1, 0],
  ['Beverages', 'Strawberry milkshake', 'Fresh strawberries blended with cold milk and vanilla ice cream.', 189, 'shake', 1, 0],
  ['Beverages', 'Hot chocolate', 'Thick dark chocolate melted into steamed milk, served with a marshmallow.', 169, 'mocha', 1, 0],

  ['Desserts', 'Butter croissant', 'Baked each morning with laminated dough and cultured butter.', 129, 'croissant', 1, 1],
  ['Desserts', 'Fudge brownie', 'A warm, dense brownie served with a scoop of vanilla ice cream.', 159, 'brownie', 1, 0],
  ['Desserts', 'Blueberry cheesecake', 'Baked cream cheese filling on a biscuit base, with blueberry compote.', 219, 'cheesecake', 1, 1],
  ['Desserts', 'Tiramisu', 'Coffee soaked sponge layered with mascarpone and cocoa.', 199, 'cake', 1, 0],
  ['Desserts', 'Glazed donut', 'Yeast raised and finished with a thin vanilla glaze.', 99, 'donut', 1, 0],
  ['Desserts', 'Red velvet slice', 'Cocoa sponge layered with tangy cream cheese frosting.', 189, 'cake', 1, 0],

  ['Fast food', 'Grilled chicken burger', 'A herb marinated chicken patty with lettuce, tomato and garlic mayo in a toasted bun.', 249, 'burger', 0, 1],
  ['Fast food', 'Veg cheese burger', 'A crisp potato and pea patty with cheddar, onions and house sauce.', 199, 'burger', 1, 0],
  ['Fast food', 'Peri peri fries', 'Skin on fries tossed in a smoky peri peri spice mix.', 149, 'fries', 1, 0],
  ['Fast food', 'Paneer tikka sandwich', 'Tandoori paneer, mint chutney and grilled peppers on multigrain bread.', 189, 'sandwich', 1, 0],
  ['Fast food', 'Margherita pizza', 'Hand stretched base, tomato sauce, fresh mozzarella and basil.', 289, 'pizza', 1, 0],
  ['Fast food', 'White sauce pasta', 'Penne in a creamy garlic sauce with mushrooms and sweet corn.', 259, 'pasta', 1, 0],

  ['Special dishes', 'Brew and Bean breakfast plate', 'Two eggs your way, sourdough toast, roasted tomatoes and sauteed mushrooms.', 299, 'breakfast', 0, 1],
  ['Special dishes', 'Smoked chicken bowl', 'Smoked chicken, herbed rice, charred corn and a yogurt dressing.', 349, 'bowl', 0, 0],
  ['Special dishes', 'Mushroom truffle toast', 'Garlic mushrooms and truffle oil on thick cut sourdough.', 269, 'toast', 1, 0],
  ['Special dishes', 'Loaded nachos', 'Corn chips with cheese sauce, beans, jalapenos and salsa.', 229, 'nachos', 1, 0]
];

const tables = [
  ['Window 1', 2], ['Window 2', 2], ['Counter 1', 2],
  ['Booth 1', 4], ['Booth 2', 4], ['Garden 1', 4],
  ['Garden 2', 6], ['Long table', 8]
];

const settings = {
  cafe_name: 'Brew & Bean',
  tagline: 'Small batch coffee and slow mornings in Mumbai.',
  about_story:
    'Brew & Bean started as a single espresso machine and a shared table. We still roast in small batches, bake every morning and cook what we would want to eat ourselves. The room is built for long conversations, laptop afternoons and quiet first coffees.',
  phone: '+91 90000 00000',
  email: 'hello@brewandbean.example',
  address: 'Brew & Bean Cafe, Sample Street, Mumbai 400001',
  opening_time: '08:00',
  closing_time: '22:00',
  slot_interval: '30',
  reservation_duration: '90',
  advance_booking_days: '30',
  cancel_cutoff_hours: '2',
  gst_percent: '5',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  x: 'https://x.com/'
};

const sampleReviews = [
  ['Ananya Deshmukh', 5, 'The cappuccino arrives hot, the foam holds, and the staff remembered my order on my second visit.'],
  ['Rohan Kulkarni', 4, 'Great croissants and a quiet room for working. The cold brew is strong, which I like.'],
  ['Meera Iyer', 5, 'Booked the long table for a birthday and the whole evening ran smoothly. The cheesecake went first.']
];

function seedIfEmpty(db) {
  const run = db.transaction(() => {
    const hasCats = db.prepare('SELECT COUNT(*) AS n FROM categories').get().n;
    if (!hasCats) {
      const addCat = db.prepare('INSERT INTO categories (name, slug, sort_order) VALUES (?, ?, ?)');
      categories.forEach((name, i) => addCat.run(name, name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), i));
      const catId = (name) => db.prepare('SELECT id FROM categories WHERE name = ?').get(name).id;
      const addItem = db.prepare(
        `INSERT INTO menu_items (category_id, name, description, price, art, is_veg, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      items.forEach(([cat, name, desc, price, art, veg, featured]) =>
        addItem.run(catId(cat), name, desc, price, art, veg, featured)
      );
    }
    if (!db.prepare('SELECT COUNT(*) AS n FROM tables').get().n) {
      const addTable = db.prepare('INSERT INTO tables (name, capacity) VALUES (?, ?)');
      tables.forEach(([name, cap]) => addTable.run(name, cap));
    }
    const addSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    Object.entries(settings).forEach(([k, v]) => addSetting.run(k, v));

    if (!db.prepare('SELECT COUNT(*) AS n FROM promo_codes').get().n && !db.prepare("SELECT value FROM settings WHERE key = 'sample_promo_seeded'").get()) {
      db.prepare('INSERT INTO promo_codes (code, percent_off) VALUES (?, ?)').run('WELCOME10', 10);
      addSetting.run('sample_promo_seeded', '1');
    }

    const seeded = db.prepare("SELECT value FROM settings WHERE key = 'sample_reviews_seeded'").get();
    if (!seeded) {
      const addReview = db.prepare(
        "INSERT INTO reviews (name, rating, comment, status) VALUES (?, ?, ?, 'approved')"
      );
      sampleReviews.forEach((r) => addReview.run(...r));
      addSetting.run('sample_reviews_seeded', '1');
    }
  });
  run();
}

function ensureAdmin(db, { name, email, password }) {
  if (!email || !password) {
    console.warn('[setup] ADMIN_EMAIL or ADMIN_PASSWORD is missing in .env. No admin account was created.');
    return;
  }
  const existing = db.prepare("SELECT * FROM users WHERE role = 'admin' AND email = ?").get(email);
  if (!existing) {
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')").run(
      name || 'Cafe Administrator',
      email,
      bcrypt.hashSync(password, 12)
    );
    console.log(`[setup] Admin account created for ${email}`);
    return;
  }
  if (!bcrypt.compareSync(password, existing.password_hash)) {
    db.prepare('UPDATE users SET password_hash = ?, name = ? WHERE id = ?').run(
      bcrypt.hashSync(password, 12),
      name || existing.name,
      existing.id
    );
    console.log('[setup] Admin password updated from .env');
  }
}

module.exports = { seedIfEmpty, ensureAdmin };
