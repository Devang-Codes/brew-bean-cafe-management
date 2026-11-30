import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const KEY = 'bb_cart';
const OPT_KEY = 'bb_cart_options';
const defaultOptions = { orderType: 'pickup', pickupTime: '', tipPercent: 0, tipCustom: 0, promo: null };

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

function loadOptions() {
  try { return { ...defaultOptions, ...(JSON.parse(localStorage.getItem(OPT_KEY)) || {}) }; } catch { return defaultOptions; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [options, setOptionsState] = useState(loadOptions);
  useEffect(() => { try { localStorage.setItem(OPT_KEY, JSON.stringify(options)); } catch { /* ignore */ } }, [options]);
  const setOptions = useCallback((patch) => setOptionsState((o) => ({ ...o, ...patch })), []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ } }, [items]);

  const add = useCallback((item, qty = 1) => {
    setItems((list) => {
      const found = list.find((l) => l.id === item.id);
      if (found) return list.map((l) => (l.id === item.id ? { ...l, quantity: Math.min(20, l.quantity + qty) } : l));
      return [...list, { id: item.id, name: item.name, price: item.price, art: item.art, image_url: item.image_url, is_veg: item.is_veg, quantity: qty }];
    });
  }, []);
  const setQty = useCallback((id, quantity) => {
    setItems((list) => (quantity <= 0 ? list.filter((l) => l.id !== id) : list.map((l) => (l.id === id ? { ...l, quantity: Math.min(20, quantity) } : l))));
  }, []);
  const remove = useCallback((id) => setItems((list) => list.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => { setItems([]); setOptionsState(defaultOptions); }, []);

  const value = useMemo(() => {
    const count = items.reduce((n, l) => n + l.quantity, 0);
    const subtotal = items.reduce((n, l) => n + l.quantity * l.price, 0);
    return { items, count, subtotal, add, setQty, remove, clear, options, setOptions };
  }, [items, options, setOptions, add, setQty, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
