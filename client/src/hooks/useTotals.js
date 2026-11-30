import { useCart } from '../context/CartContext.jsx';
import { useSettings } from '../context/SettingsContext.jsx';

// One place that works out every number shown in the cart, checkout and summary.
export function useTotals() {
  const { subtotal, options } = useCart();
  const { settings } = useSettings();
  const gst = Number(settings.gst_percent) || 0;
  const discount = options.promo ? Math.floor((subtotal * options.promo.percentOff) / 100) : 0;
  const taxable = subtotal - discount;
  const tax = Math.round((taxable * gst) / 100);
  const tip = [10, 15, 20].includes(options.tipPercent) ? Math.round((subtotal * options.tipPercent) / 100) : Number(options.tipCustom) || 0;
  return { subtotal, discount, tax, gst, tip, total: taxable + tax + tip, promo: options.promo };
}

// Pickup time choices every 15 minutes from now until shortly before closing.
export function timeChoices(settings) {
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const open = toMin(settings.opening_time || '08:00');
  const close = toMin(settings.closing_time || '22:00');
  const now = new Date();
  const earliest = Math.max(open, Math.ceil((now.getHours() * 60 + now.getMinutes() + 15) / 15) * 15);
  const out = [];
  for (let m = earliest; m <= close - 15; m += 15) out.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  return out;
}
