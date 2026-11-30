import { useState } from 'react';
import { Minus, Plus, ShoppingBagOpen } from '@phosphor-icons/react';
import { MenuArt } from './Art.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../utils/format.js';

export function MenuCard({ item }) {
  const cart = useCart();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const available = Boolean(item.is_available);
  const inCart = cart.items.find((l) => l.id === item.id);

  const add = () => {
    cart.add(item, qty);
    toast(`${qty} × ${item.name} added to your cart`);
    setQty(1);
  };

  return (
    <article className={`menu-card ${available ? '' : 'unavailable'}`}>
      <div className="art"><MenuArt kind={item.art} imageUrl={item.image_url} alt={item.name} /></div>
      <div className="menu-card-body">
        <div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <span className={`veg-dot ${item.is_veg ? '' : 'non'}`} role="img" aria-label={item.is_veg ? 'Vegetarian' : 'Contains meat or egg'} style={{ marginTop: 'var(--s-75)' }} />
          <h3 className="title-2">{item.name}</h3>
        </div>
        <p className="body-6 muted">{item.description}</p>
        <div className="menu-card-foot">
          <span className="price">{money(item.price)}</span>
          {available ? (
            <div className="row" style={{ gap: 'var(--s-75)', flexWrap: 'nowrap' }}>
              <div className="stepper sm" aria-label={`Quantity for ${item.name}`}>
                <button aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus size={16} /></button>
                <span aria-live="polite">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))}><Plus size={16} /></button>
              </div>
              <button className="btn btn-primary btn-sm" onClick={add} aria-label={`Add ${item.name} to cart`}>
                <ShoppingBagOpen size={16} weight="bold" /> Add
              </button>
            </div>
          ) : (
            <span className="badge bad">Sold out today</span>
          )}
        </div>
        {inCart && <p className="caption-4 muted">{inCart.quantity} in your cart</p>}
      </div>
    </article>
  );
}
