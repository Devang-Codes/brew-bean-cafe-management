import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import CustomerLayout from './layouts/CustomerLayout.jsx';
import { AdminGuard, CustomerGuard } from './components/Guards.jsx';
import { Skeleton } from './components/ui.jsx';
import Home from './pages/customer/Home.jsx';
import Menu from './pages/customer/Menu.jsx';
import { About, Gallery } from './pages/customer/AboutGallery.jsx';
import Reserve from './pages/customer/Reserve.jsx';
import Reviews from './pages/customer/Reviews.jsx';
import Contact from './pages/customer/Contact.jsx';
import { Login, Signup } from './pages/customer/AuthPages.jsx';
import Cart from './pages/customer/Cart.jsx';
import Checkout from './pages/customer/Checkout.jsx';
import OrderConfirmation from './pages/customer/OrderConfirmation.jsx';
import Account from './pages/customer/Account.jsx';
import { Privacy, Terms, NotFound } from './pages/customer/Misc.jsx';

const AdminLayout = lazy(() => import('./layouts/AdminLayout.jsx'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const AdminMenu = lazy(() => import('./pages/admin/MenuAdmin.jsx'));
const AdminOrders = lazy(() => import('./pages/admin/OrdersAdmin.jsx'));
const AdminReservations = lazy(() => import('./pages/admin/ReservationsAdmin.jsx'));
const AdminTables = lazy(() => import('./pages/admin/TablesAdmin.jsx'));
const AdminCustomers = lazy(() => import('./pages/admin/CustomersAdmin.jsx'));
const AdminReviews = lazy(() => import('./pages/admin/ReviewsAdmin.jsx'));
const AdminMessages = lazy(() => import('./pages/admin/MessagesAdmin.jsx'));
const AdminPromos = lazy(() => import('./pages/admin/PromosAdmin.jsx'));
const AdminSettings = lazy(() => import('./pages/admin/SettingsAdmin.jsx'));

export default function App() {
  return (
    <Suspense fallback={<div className="container page-top"><Skeleton height={240} /></div>}>
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route index element={<Home />} />
          <Route path="menu" element={<Menu />} />
          <Route path="about" element={<About />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="reserve" element={<Reserve />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<CustomerGuard><Checkout /></CustomerGuard>} />
          <Route path="order/:id" element={<CustomerGuard><OrderConfirmation /></CustomerGuard>} />
          <Route path="account" element={<CustomerGuard><Account /></CustomerGuard>} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
          <Route index element={<AdminDashboard />} />
          <Route path="menu" element={<AdminMenu />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reservations" element={<AdminReservations />} />
          <Route path="tables" element={<AdminTables />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="promos" element={<AdminPromos />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
