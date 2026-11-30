import { Link } from 'react-router-dom';
import { ArrowRight, Armchair, Bread, Coffee } from '@phosphor-icons/react';
import { MenuArt } from '../../components/Art.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Carousel } from '../../components/Carousel.jsx';
import { MenuCard } from '../../components/MenuCard.jsx';
import { Reveal, TaglineReveal } from '../../components/Reveal.jsx';
import { Stars } from '../../components/Rating.jsx';
import { SectionHead, SkeletonGrid, SkeletonRows } from '../../components/ui.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { formatTime, money } from '../../utils/format.js';

export default function Home() {
  usePageMeta('Small batch coffee, fresh bakes and table booking', 'Order coffee, desserts and fast food online or book a table at Brew & Bean in Mumbai.');
  const { settings } = useSettings();
  const menu = useFetch('/menu');
  const reviews = useFetch('/reviews');
  const cart = useCart();
  const toast = useToast();
  const available = menu.data ? menu.data.items.filter((i) => i.is_available) : [];
  // Best sellers come from real order counts. Until orders exist, items marked for the homepage fill the row.
  const bestSellers = [...available].sort((a, b) => b.sold - a.sold || b.is_featured - a.is_featured || a.id - b.id).slice(0, 3);
  const featured = available.filter((i) => i.is_featured && !bestSellers.some((b) => b.id === i.id)).slice(0, 4);
  const stats = reviews.data && reviews.data.stats;
  const hours = `${formatTime(settings.opening_time)} to ${formatTime(settings.closing_time)}`;
  const cutoff = settings.cancel_cutoff_hours;

  const faqs = [
    ['What are your opening hours?', `We are open every day from ${hours}. Table bookings are available inside those hours.`],
    ['Can I order ahead for pickup?', 'Yes. Add items to your cart, sign in, and choose pickup at checkout. You can follow the order status from your account.'],
    ['How do I pay?', 'Payment is collected at the cafe by cash, UPI or card. The website does not take online payments, so your total is the same one you see at checkout.'],
    ['Can I cancel an order or a booking?', `You can cancel an order from your account while it is still pending. Table bookings can be cancelled until ${cutoff} hours before the start time.`],
    ['Do you have vegetarian options?', 'Yes. Every item on the menu carries a green or red marker, and you can filter the menu to vegetarian dishes only.'],
    ['What if my group is large?', 'Our biggest table seats eight. For larger groups, send us a message from the contact page and we will help you plan.']
  ];

  return (
    <>
      <section className="hero real-hero">
        <div className="container real-hero-grid">
          <div className="real-hero-copy">
            <p className="eyebrow">INDEPENDENT COFFEE · FRESH FROM OUR KITCHEN</p>
            <h1 className="heading-1 hero-title">Good coffee.<br /><em>Good company.</em></h1>
            <p className="body-3 hero-sub">A neighbourhood cafe for slow mornings, proper coffee and something fresh from the oven. Find your usual, or stay for one more.</p>
            <div className="row hero-actions" style={{ gap: 'var(--s-100)' }}>
              <Link to="/menu" className="btn btn-primary btn-lg">Explore the menu <ArrowRight size={18} /></Link>
              <Link to="/reserve" className="btn btn-ghost btn-lg">Book a table</Link>
            </div>
            <div className="hero-details">
              <span><i className="open-dot" /> Open daily</span>
              <span>{hours}</span>
              {stats && stats.count > 0 && <span className="proof"><Stars value={stats.average} /> {stats.average} ({stats.count} reviews)</span>}
            </div>
          </div>
          <div className="real-hero-photo">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1500&q=88" alt="Freshly brewed coffee on a cafe table" fetchPriority="high" />
            <div className="photo-note"><span>MADE WITH CARE</span><strong>Your daily coffee ritual.</strong></div>
          </div>
        </div>
      </section>

      <section className="real-intro section-tight">
        <div className="container real-intro-grid">
          <p className="eyebrow">A LITTLE ABOUT US</p>
          <p className="real-intro-text">We believe the best cafe moments are the simple ones — <em>a well-made cup, a warm pastry, and time to enjoy both.</em></p>
          <Link to="/about" className="text-link">Get to know us <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="section real-best-sellers">
        <div className="container">
          <SectionHead title="A few house favourites" text="The things our regulars come back for." action={<Link to="/menu" className="btn btn-secondary">View full menu <ArrowRight size={18} /></Link>} />
          {menu.loading ? <SkeletonRows rows={1} height={160} /> : (
            <div className="bs-grid real-bs-grid">
              {bestSellers.map((item, index) => (
                <article className="bs-card real-bs-card" key={item.id}>
                  <div className="bs-photo"><MenuArt kind={item.art} imageUrl={item.image_url} alt={item.name} /></div>
                  <div className="real-bs-meta"><span>0{index + 1} / HOUSE FAVOURITE</span><span>{money(item.price)}</span></div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <button className="text-link" onClick={() => { cart.add(item, 1); toast(`${item.name} added to your cart`); }}>Add to order <ArrowRight size={16} /></button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="real-feature-band">
        <div className="real-feature-image"><img src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85" alt="Barista preparing coffee at an espresso machine" loading="lazy" /></div>
        <div className="real-feature-copy">
          <p className="eyebrow">THE BREW & BEAN WAY</p>
          <h2 className="heading-2">No shortcuts.<br /><em>Just good coffee.</em></h2>
          <p className="body-3">From the first grind of the morning to the last pastry from the oven, we keep the focus on good ingredients, thoughtful preparation and friendly service.</p>
          <Link to="/about" className="btn btn-light">Our story <ArrowRight size={18} /></Link>
        </div>
      </section>

      <section className="section-tight">
        <div className="container real-values-grid">
          {[
            [Coffee, 'Coffee worth slowing down for', 'Thoughtfully prepared espresso, milk drinks and cold coffee made to order.'],
            [Bread, 'Fresh from the oven', 'A rotating selection of pastries and bakes, prepared for the day ahead.'],
            [Armchair, 'Make yourself at home', 'Come by for a quick takeaway or settle in for a long catch-up.']
          ].map(([Icon, title, text]) => (
            <Reveal key={title} delay={0} className="real-value">
              <span className="real-value-icon"><Icon size={25} /></span>
              <h2 className="title-1">{title}</h2>
              <p className="body-6 muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section real-menu-feature">
        <div className="container real-menu-feature-grid">
          <div>
            <p className="eyebrow">SOMETHING FOR EVERY MOOD</p>
            <h2 className="heading-2">A good day starts<br /><em>with your kind of brew.</em></h2>
            <p className="body-3 muted">Coffee, cold drinks, fresh bakes and satisfying bites. Browse the menu and order ahead for pickup.</p>
            <Link to="/menu" className="btn btn-primary btn-lg">Browse the menu <ArrowRight size={18} /></Link>
          </div>
          <div className="real-menu-photo"><img src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85" alt="A freshly made latte with latte art" loading="lazy" /></div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container">
          <SectionHead title="More from the counter" text="Fresh picks from the kitchen, ready when you are." action={<Link to="/menu" className="btn btn-secondary">See the full menu <ArrowRight size={18} /></Link>} />
          {menu.loading ? <SkeletonGrid count={4} /> : <div className="menu-grid">{featured.map((i) => <MenuCard key={i.id} item={i} />)}</div>}
        </div>
      </section>

      <section className="section-tight">
        <div className="container real-gallery-strip">
          <div><p className="eyebrow">COME ON IN</p><h2 className="heading-2">Your corner of the neighbourhood.</h2><Link to="/gallery" className="text-link">Take a look around <ArrowRight size={16} /></Link></div>
          <div className="real-gallery-images">
            <img src="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85" alt="Warm cafe interior" loading="lazy" />
            <img src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85" alt="Freshly baked croissants" loading="lazy" />
          </div>
        </div>
      </section>

      {reviews.data && reviews.data.reviews.length > 0 && (
        <section className="section">
          <div className="container"><SectionHead title="Kind words from our guests" action={<Link to="/reviews" className="btn btn-secondary">All reviews</Link>} />
            <div className="grid grid-3">{reviews.data.reviews.slice(0, 3).map((r, i) => (
              <Reveal as="figure" key={r.id} delay={i * 80} className="review-card"><Stars value={r.rating} /><blockquote className="body-3" style={{ margin: 0 }}>{r.comment}</blockquote><figcaption className="caption-1 muted">{r.name}</figcaption></Reveal>
            ))}</div>
          </div>
        </section>
      )}

      <section className="section-tight"><div className="container faq measure" style={{ marginInline: 'auto' }}>
        <h2 className="heading-3" style={{ marginBottom: 'var(--s-300)' }}>A few things you might be wondering</h2>
        {faqs.map(([q, a]) => <details key={q}><summary className="body-1">{q}</summary><p className="body-6">{a}</p></details>)}
      </div></section>

      <section className="section real-visit-cta"><div className="container"><div className="real-visit-inner">
        <p className="eyebrow">WE'LL PUT THE KETTLE ON</p><h2 className="heading-2">Come for the coffee.<br /><em>Stay for the moment.</em></h2>
        <p className="body-3">Order something lovely or save a seat for your next catch-up.</p>
        <div className="row" style={{ justifyContent: 'center', gap: 'var(--s-100)' }}><Link to="/menu" className="btn btn-light btn-lg">Order online</Link><Link to="/reserve" className="btn btn-ghost-light btn-lg">Reserve a table</Link></div>
      </div></div></section>
    </>
  );
}
