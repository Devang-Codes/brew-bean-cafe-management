const express = require('express');
const rateLimit = require('express-rate-limit');
const { optionalAuth, requireCustomer, requireAdmin } = require('../middleware/auth');
const auth = require('../controllers/authController');
const pub = require('../controllers/publicController');
const reservations = require('../controllers/reservationController');
const orders = require('../controllers/orderController');
const account = require('../controllers/accountController');
const admin = require('../controllers/adminController');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' }
});

router.get('/health', (req, res) => res.json({ ok: true }));

/* Public */
router.get('/settings', pub.settings);
router.get('/menu', pub.menu);
router.get('/reviews', pub.reviews);
router.post('/contact', pub.contact);
router.get('/reservations/rules', reservations.rules);
router.get('/reservations/slots', reservations.slots);
router.get('/reservations/availability', reservations.availability);
router.post('/reservations', optionalAuth, reservations.create);

/* Customer auth and account */
router.post('/auth/register', authLimiter, auth.register);
router.post('/auth/login', authLimiter, auth.customerLogin);
router.get('/auth/me', requireCustomer, auth.me);
router.put('/me', requireCustomer, account.update);
router.put('/me/password', requireCustomer, account.changePassword);
router.get('/me/reviews', requireCustomer, account.myReviews);
router.get('/me/orders', requireCustomer, orders.mine);
router.get('/me/orders/:id', requireCustomer, orders.getMine);
router.post('/me/orders/:id/cancel', requireCustomer, orders.cancelMine);
router.get('/me/reservations', requireCustomer, reservations.mine);
router.post('/me/reservations/:id/cancel', requireCustomer, reservations.cancelMine);
router.post('/orders', requireCustomer, orders.create);
router.post('/promo/validate', orders.validatePromo);
router.post('/reviews', requireCustomer, pub.createReview);

/* Admin */
router.post('/admin/auth/login', authLimiter, auth.adminLogin);
const a = express.Router();
a.use(requireAdmin);
a.get('/auth/me', auth.me);
a.get('/dashboard', admin.dashboard);
a.get('/menu', admin.menuList);
a.post('/menu/items', admin.itemCreate);
a.put('/menu/items/:id', admin.itemUpdate);
a.patch('/menu/items/:id/availability', admin.itemAvailability);
a.delete('/menu/items/:id', admin.itemDelete);
a.post('/menu/categories', admin.categoryCreate);
a.put('/menu/categories/:id', admin.categoryUpdate);
a.delete('/menu/categories/:id', admin.categoryDelete);
a.get('/orders', admin.orders);
a.patch('/orders/:id/status', admin.orderStatus);
a.patch('/orders/:id/payment', admin.orderPayment);
a.get('/reservations', admin.reservations);
a.patch('/reservations/:id/status', admin.reservationStatus);
a.get('/tables', admin.tables);
a.post('/tables', admin.tableCreate);
a.put('/tables/:id', admin.tableUpdate);
a.delete('/tables/:id', admin.tableDelete);
a.get('/promos', admin.promos);
a.post('/promos', admin.promoCreate);
a.patch('/promos/:id', admin.promoToggle);
a.delete('/promos/:id', admin.promoDelete);
a.get('/customers', admin.customers);
a.get('/reviews', admin.reviews);
a.patch('/reviews/:id', admin.reviewStatus);
a.delete('/reviews/:id', admin.reviewDelete);
a.get('/messages', admin.messages);
a.patch('/messages/:id', admin.messageRead);
a.delete('/messages/:id', admin.messageDelete);
a.get('/settings', admin.settings);
a.put('/settings', admin.settingsUpdate);
router.use('/admin', a);

module.exports = router;
