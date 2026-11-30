import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CaretLeft, Clock, MapPin, Minus, Plus, ShoppingBag, Tag, Trash } from '@phosphor-icons/react';
import { MenuArt } from '../../components/Art.jsx';
import { Brand, EmptyState } from '../../components/ui.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { timeChoices, useTotals } from '../../hooks/useTotals.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatTime, money } from '../../utils/format.js';

// Totals block shared by the cart and checkout pages.
export function TotalsRows() {
  const t = useTotals();
  const { options } = useCart();
  return (
    <div className="cart-total-rows">
      <div className="sum-row"><span>Subtotal</span><span className="nums">{money(t.subtotal)}</span></div>
      {t.discount > 0 && <div className="sum-row"><span>Promo {t.promo.code} ({t.promo.percentOff}% off)</span><span className="nums">-{money(t.discount)}</span></div>}
      <div className="sum-row"><span>Tax ({t.gst}%)</span><span className="nums">{money(t.tax)}</span></div>
      {t.tip > 0 && <div className="sum-row"><span>Tip{[10, 15, 20].includes(options.tipPercent) ? ` (${options.tipPercent}%)` : ''}</span><span className="nums">{money(t.tip)}</span></div>}
      <hr className="orange-rule" style={{ margin: 'var(--s-100) 0' }} />
      <div className="sum-row sum-total"><span>Total</span><span className="nums">{money(t.total)}</span></div>
    </div>
  );
}

export function HowToGet({ editable }) {
  const { options, setOptions } = useCart();
  const { settings } = useSettings();
  const [editing, setEditing] = useState(false);
  const choices = timeChoices(settings);
  const where = options.orderType === 'pickup' ? `Pickup: ${settings.cafe_name}` : `Dine in: ${settings.cafe_name}`;
  return (
    <div>
      <div className="row-between">
        <span className="cart-label">How to get it</span>
        {editable && <button className="link-btn" onClick={() => setEditing((e) => !e)}>{editing ? 'Done' : 'Change'}</button>}
      </div>
      <div className="how-row"><MapPin size={20} weight="fill" /><span>{where}</span></div>
      <div className="how-row"><Clock size={20} weight="fill" /><span>{options.pickupTime ? `Today at ${formatTime(options.pickupTime)}` : 'As soon as possible'}</span></div>
      {editing && (
        <div className="stack-2" style={{ marginTop: 'var(--s-100)' }}>
          <div className="tip-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <button type="button" className="tip" aria-pressed={options.orderType === 'pickup'} onClick={() => setOptions({ orderType: 'pickup' })}>Pickup</button>
            <button type="button" className="tip" aria-pressed={options.orderType === 'dine_in'} onClick={() => setOptions({ orderType: 'dine_in' })}>Dine in</button>
          </div>
          <div className="field">
            <label htmlFor="pickup-time">Time today</label>
            <select id="pickup-time" className="select" value={options.pickupTime} onChange={(e) => setOptions({ pickupTime: e.target.value })}>
              <option value="">As soon as possible</option>
              {choices.map((c) => <option key={c} value={c}>{formatTime(c)}</option>)}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Cart() {
  usePageMeta('Your cart');
  const cart = useCart();
  const t = useTotals();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { options, setOptions } = cart;
  const [code, setCode] = useState('');
  const [promoMsg, setPromoMsg] = useState({ type: '', text: '' });
  const [custom, setCustom] = useState(false);

  const applyPromo = async () => {
    if (!code.trim()) return;
    try {
      const r = await api.post('/promo/validate', { code });
      setOptions({ promo: r });
      setPromoMsg({ type: 'success', text: `${r.code} applied. ${r.percentOff}% off your items.` });
      setCode('');
    } catch (err) { setPromoMsg({ type: 'error', text: err.message }); }
  };
  const tipPick = (pct) => { setCustom(false); setOptions({ tipPercent: options.tipPercent === pct ? 0 : pct, tipCustom: 0 }); };

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="cart-page">
        <div className="cart-top">
          <Link to="/menu" className="back-link"><CaretLeft size={16} weight="bold" /> Continue Shopping</Link>
          <Brand name={settings.cafe_name} />
          <span />
        </div>
        <h1 className="cart-title">Your cart</h1>
        {cart.items.length === 0 ? (
          <div style={{ marginTop: 'var(--s-300)' }}><EmptyState icon={ShoppingBag} title="Your cart is empty" text="Add a coffee or something to eat and it will show up here." action={<Link to="/menu" className="btn btn-primary">Browse the menu</Link>} /></div>
        ) : (
          <div className="two-col" style={{ marginTop: 'var(--s-100)' }}>
            <div>
              <p className="cart-sub">Your order ({cart.count} item{cart.count > 1 ? 's' : ''})</p>
              {cart.items.map((l) => (
                <div className="cart-item" key={l.id}>
                  <div className="cart-thumb"><MenuArt kind={l.art} imageUrl={l.image_url} alt={l.name} /></div>
                  <div className="stack-1">
                    <h2 className="cart-name">{l.name}</h2>
                    <p className="cart-desc nums">{money(l.price)} each</p>
                    <div className="qty" style={{ marginTop: 'var(--s-75)' }}>
                      <button className="round-btn" aria-label={`Decrease ${l.name}`} onClick={() => cart.setQty(l.id, l.quantity - 1)}><Minus size={14} weight="bold" /></button>
                      <span aria-live="polite">{l.quantity}</span>
                      <button className="round-btn" aria-label={`Increase ${l.name}`} onClick={() => cart.setQty(l.id, l.quantity + 1)}><Plus size={14} weight="bold" /></button>
                    </div>
                  </div>
                  <div className="cart-side">
                    <span className="cart-price">{money(l.price * l.quantity)}</span>
                    <button className="trash-btn" aria-label={`Remove ${l.name}`} onClick={() => cart.remove(l.id)}><Trash size={20} /></button>
                  </div>
                </div>
              ))}
              <Link to="/menu" className="btn btn-orange-outline btn-block" style={{ marginTop: 'var(--s-100)' }}>Add more items</Link>
            </div>

            <aside className="stack-2 sticky">
              <HowToGet editable />
              <hr className="orange-rule" />
              <div className="stack-2">
                <span className="cart-label">Add a tip</span>
                <div className="tip-grid">
                  {[10, 15, 20].map((p) => (
                    <button type="button" key={p} className="tip" aria-pressed={options.tipPercent === p} onClick={() => tipPick(p)}>{p}%<small>{money(Math.round((t.subtotal * p) / 100))}</small></button>
                  ))}
                  <button type="button" className="tip" aria-pressed={custom || (options.tipCustom > 0 && !options.tipPercent)} onClick={() => { setCustom(true); setOptions({ tipPercent: 0 }); }}>Other<small>{options.tipCustom > 0 ? money(options.tipCustom) : 'Amount'}</small></button>
                </div>
                {custom && (
                  <div className="field"><label htmlFor="tip-custom">Tip in rupees</label>
                    <input id="tip-custom" className="input" inputMode="numeric" value={options.tipCustom || ''} onChange={(e) => setOptions({ tipCustom: Math.min(5000, Number(e.target.value.replace(/\D/g, '')) || 0) })} /></div>
                )}
              </div>
              <hr className="orange-rule" />
              <div className="stack-1">
                <div className="promo">
                  <Tag size={20} weight="fill" />
                  <input aria-label="Promo code" placeholder="Promo code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyPromo(); } }} />
                  <button type="button" className="btn btn-orange" onClick={applyPromo}>Apply</button>
                </div>
                {promoMsg.text && <p className={`body-6`} role="status" style={{ color: promoMsg.type === 'error' ? 'var(--bad)' : 'var(--good)' }}>{promoMsg.text}</p>}
                {options.promo && <button className="link-btn" style={{ textAlign: 'left' }} onClick={() => { setOptions({ promo: null }); setPromoMsg({ type: '', text: '' }); }}>Remove {options.promo.code}</button>}
              </div>
              <hr className="orange-rule" />
              <TotalsRows />
              <button className="btn btn-orange btn-lg btn-block" onClick={() => navigate('/checkout')}>Continue to payment</button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
