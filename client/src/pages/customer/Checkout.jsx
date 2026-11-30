import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { CaretLeft, Info } from '@phosphor-icons/react';
import { Field, FormError } from '../../components/ui.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useCustomerAuth } from '../../context/AuthContext.jsx';
import { useTotals } from '../../hooks/useTotals.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { money } from '../../utils/format.js';
import { compact, isPhone } from '../../utils/validate.js';
import { HowToGet, TotalsRows } from './Cart.jsx';

export default function Checkout() {
  usePageMeta('Payment');
  const { user } = useCustomerAuth();
  const cart = useCart();
  const t = useTotals();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '', paymentMethod: 'cash', notes: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (cart.items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const next = compact({ name: form.name.trim().length < 2 ? 'Enter your name.' : '', phone: isPhone(form.phone) ? '' : 'Enter a valid phone number.' });
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      const order = await api.post('/orders', {
        ...form,
        orderType: cart.options.orderType,
        pickupTime: cart.options.pickupTime,
        tipAmount: t.tip,
        promoCode: cart.options.promo ? cart.options.promo.code : '',
        items: cart.items.map((l) => ({ menuItemId: l.id, quantity: l.quantity }))
      }, 'customer');
      cart.clear();
      navigate(`/order/${order.id}`, { replace: true, state: { placed: true } });
    } catch (err) { setFormError(err.message); setErrors(err.fields || {}); setBusy(false); }
  };

  const Radio = ({ value, title }) => (
    <label className="radio-card">
      <input type="radio" name="paymentMethod" value={value} checked={form.paymentMethod === value} onChange={() => set('paymentMethod', value)} />
      <span className="body-1">{title}</span>
    </label>
  );

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="cart-page">
        <div className="cart-top"><Link to="/cart" className="back-link"><CaretLeft size={16} weight="bold" /> Back to cart</Link><span /><span /></div>
        <h1 className="cart-title">Payment</h1>
        <form className="two-col" style={{ marginTop: 'var(--s-300)' }} onSubmit={submit} noValidate>
          <div className="stack-3">
            <FormError message={formError} />
            <section className="stack-2">
              <span className="cart-label">Your details</span>
              <div className="form-grid two">
                <Field label="Name" htmlFor="o-name" error={errors.name}><input id="o-name" className="input" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
                <Field label="Phone number" htmlFor="o-phone" error={errors.phone}><input id="o-phone" type="tel" className="input" autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
                <Field label="Notes for the kitchen" htmlFor="o-notes" hint="Optional. Less sugar, no onions, allergies." className="span-2"><textarea id="o-notes" className="textarea" maxLength={300} value={form.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
              </div>
            </section>
            <hr className="orange-rule" />
            <section className="stack-2">
              <span className="cart-label">Pay at the cafe</span>
              <div className="notice"><Info size={20} weight="bold" style={{ flex: 'none' }} /><span>Online payment is not enabled. You pay when you collect your order or finish your meal. Choose the method you plan to use.</span></div>
              <div className="grid grid-3" style={{ gap: 'var(--s-100)' }}><Radio value="cash" title="Cash" /><Radio value="upi" title="UPI" /><Radio value="card" title="Card" /></div>
            </section>
          </div>
          <aside className="stack-2 sticky">
            <HowToGet />
            <hr className="orange-rule" />
            <ul className="body-6 stack-1">{cart.items.map((l) => <li key={l.id} className="sum-row"><span>{l.quantity} × {l.name}</span><span className="nums">{money(l.quantity * l.price)}</span></li>)}</ul>
            <hr className="orange-rule" />
            <TotalsRows />
            <button className="btn btn-orange btn-lg btn-block" disabled={busy}>{busy ? 'Placing order' : 'Place order'}</button>
          </aside>
        </form>
      </div>
    </div>
  );
}
