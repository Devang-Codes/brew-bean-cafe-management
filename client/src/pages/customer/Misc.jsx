import { Link } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { useSettings } from '../../context/SettingsContext.jsx';

export function NotFound() {
  usePageMeta('Page not found');
  return (
    <div className="container not-found">
      <p className="title-1 muted">Error 404</p>
      <h1 className="heading-2">This page is not on the menu</h1>
      <p className="body-3 muted measure">The link may be old or mistyped. Head back to the homepage or have a look at what we are serving today.</p>
      <div className="row"><Link to="/" className="btn btn-primary">Back to home</Link><Link to="/menu" className="btn btn-secondary">See the menu</Link></div>
    </div>
  );
}

export function Privacy() {
  usePageMeta('Privacy policy');
  const { settings } = useSettings();
  return (
    <div className="container page-top legal measure" style={{ paddingBottom: 'var(--s-400)' }}>
      <h1 className="heading-2">Privacy policy</h1>
      <p className="body-3 muted">This page explains what {settings.cafe_name} stores when you use this website. It is a starting template. Have it reviewed before you run a real business on it.</p>
      <h2 className="heading-6">What we store</h2>
      <p className="body-3">Your name, email address and phone number when you create an account, book a table, place an order or send a message. We also store the contents of your orders and bookings, and the reviews you write.</p>
      <h2 className="heading-6">How passwords are handled</h2>
      <p className="body-3">Passwords are hashed before they are saved. Nobody at the cafe can read your password.</p>
      <h2 className="heading-6">How we use your details</h2>
      <p className="body-3">We use them to prepare your orders, hold your tables and reply to your messages. We do not sell your details.</p>
      <h2 className="heading-6">Your choices</h2>
      <p className="body-3">You can update your name and phone number from your account. To delete your account, write to {settings.email}.</p>
    </div>
  );
}

export function Terms() {
  usePageMeta('Terms of use');
  const { settings } = useSettings();
  return (
    <div className="container page-top legal measure" style={{ paddingBottom: 'var(--s-400)' }}>
      <h1 className="heading-2">Terms of use</h1>
      <p className="body-3 muted">A short summary of how ordering and booking work at {settings.cafe_name}. It is a starting template and should be reviewed before real use.</p>
      <h2 className="heading-6">Orders</h2>
      <p className="body-3">Orders are confirmed by the cafe. Prices include the tax shown at checkout. Payment is collected at the cafe. You can cancel an order from your account while it is pending.</p>
      <h2 className="heading-6">Table bookings</h2>
      <p className="body-3">A booking holds a table for {settings.reservation_duration} minutes from the start time. You can cancel from your account until {settings.cancel_cutoff_hours} hours before the start time. We may release a table if a party arrives more than fifteen minutes late.</p>
      <h2 className="heading-6">Reviews</h2>
      <p className="body-3">Reviews are checked before they appear. We may remove reviews that are abusive or unrelated to your visit.</p>
    </div>
  );
}
