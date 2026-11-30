import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ForkKnife, MagnifyingGlass } from '@phosphor-icons/react';
import { MenuCard } from '../../components/MenuCard.jsx';
import { EmptyState, LoadError, SkeletonGrid } from '../../components/ui.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { money } from '../../utils/format.js';

export default function Menu() {
  usePageMeta('Menu', 'Coffee, beverages, desserts, fast food and special dishes. Search, filter and order online.');
  const { data, loading, error, reload } = useFetch('/menu');
  const cart = useCart();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [params] = useSearchParams();
  const searchRef = useRef(null);
  useEffect(() => { if (params.get('search') && searchRef.current) searchRef.current.focus(); }, [params]);

  const groups = useMemo(() => {
    if (!data) return [];
    const q = query.trim().toLowerCase();
    return data.categories
      .filter((c) => category === 'all' || String(c.id) === category)
      .map((c) => {
        let items = data.items.filter((i) => i.category_id === c.id);
        if (q) items = items.filter((i) => `${i.name} ${i.description}`.toLowerCase().includes(q));
        if (vegOnly) items = items.filter((i) => i.is_veg);
        if (sort === 'low') items = [...items].sort((a, b) => a.price - b.price);
        if (sort === 'high') items = [...items].sort((a, b) => b.price - a.price);
        return { ...c, items };
      })
      .filter((g) => g.items.length);
  }, [data, category, query, vegOnly, sort]);

  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-800)' }}>
      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <h1 className="heading-2">Our menu</h1>
        <p className="body-3 muted measure">Everything is made to order. Green markers are vegetarian, red markers contain meat or egg.</p>
      </div>

      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <div className="row" style={{ gap: 'var(--s-200)' }}>
          <div className="search">
            <MagnifyingGlass size={20} />
            <input ref={searchRef} className="input" type="search" placeholder="Search coffee, burgers, cake" aria-label="Search the menu" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="select" style={{ width: 'auto' }} aria-label="Sort items" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Menu order</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
          <button className="tab" aria-pressed={vegOnly} onClick={() => setVegOnly((v) => !v)}>Vegetarian only</button>
        </div>
        <div className="tabs" role="tablist" aria-label="Menu categories">
          <button className="tab" role="tab" aria-selected={category === 'all'} onClick={() => setCategory('all')}>All</button>
          {data && data.categories.map((c) => (
            <button key={c.id} className="tab" role="tab" aria-selected={category === String(c.id)} onClick={() => setCategory(String(c.id))}>{c.name}</button>
          ))}
        </div>
      </div>

      {loading ? <SkeletonGrid /> : error ? <LoadError message={error} onRetry={reload} /> : groups.length === 0 ? (
        <EmptyState icon={ForkKnife} title="Nothing matches that search" text="Try a different word, clear the vegetarian filter or pick another category." action={<button className="btn btn-secondary" onClick={() => { setQuery(''); setVegOnly(false); setCategory('all'); }}>Clear filters</button>} />
      ) : (
        <div className="stack-4">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`cat-${g.id}`}>
              <h2 className="heading-4" id={`cat-${g.id}`} style={{ marginBottom: 'var(--s-200)' }}>{g.name}</h2>
              <div className="menu-grid">{g.items.map((i) => <MenuCard key={i.id} item={i} />)}</div>
            </section>
          ))}
        </div>
      )}

      {cart.count > 0 && (
        <div className="cart-bar">
          <span className="body-4">{cart.count} item{cart.count > 1 ? 's' : ''} · {money(cart.subtotal)}</span>
          <Link to="/cart" className="btn btn-primary btn-sm">View cart</Link>
        </div>
      )}
    </div>
  );
}
