import { Link } from 'react-router-dom';
import { Armchair, Bread, Coffee, Leaf, ShoppingBag, Table } from '@phosphor-icons/react';
import { Carousel } from '../../components/Carousel.jsx';
import { Scene, SCENES } from '../../components/Art.jsx';
import { Reveal } from '../../components/Reveal.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { usePageMeta } from '../../hooks/usePageMeta.js';

export function About() {
  usePageMeta('About us', 'The story, services and specialties behind Brew & Bean.');
  const { settings } = useSettings();
  const services = [
    [Armchair, 'Dine in', 'Window seats, garden tables and a long table for groups.'],
    [ShoppingBag, 'Pickup orders', 'Order online, pay at the counter and collect when the status turns ready.'],
    [Table, 'Table booking', 'Reserve a table by date, time and party size. Cancel from your account.']
  ];
  const specialties = [
    [Coffee, 'Small batch coffee', 'Espresso, filter and cold brew, brewed fresh in small amounts.'],
    [Bread, 'Daily bakes', 'Croissants, brownies and cakes made each morning.'],
    [Leaf, 'Clear dietary labels', 'Every dish is marked vegetarian or non vegetarian.']
  ];
  return (
    <div className="container page-top">
      <div className="stack-3 measure">
        <h1 className="heading-2">Our story</h1>
        <p className="body-3 muted">{settings.about_story}</p>
      </div>

      <section className="section-tight">
        <h2 className="heading-4" style={{ marginBottom: 'var(--s-300)' }}>Services</h2>
        <div className="grid grid-3">
          {services.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={i * 80} className="card stack-2">
              <span className="empty-icon" style={{ margin: 0 }}><Icon size={24} /></span>
              <h3 className="title-1">{title}</h3><p className="body-6 muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-tight">
        <div className="grid grid-2" style={{ alignItems: 'center' }}>
          <Reveal className="stack-2">
            <h2 className="heading-4">The experience</h2>
            <p className="body-3 muted">The room is warm, the music stays low and nobody hurries you out. Bring a book, a laptop or a long conversation. Garden tables are shaded until late afternoon and the window seats catch the morning light.</p>
            <div><Link to="/reserve" className="btn btn-primary">Book a table</Link></div>
          </Reveal>
          <Reveal className="hero-visual"><Scene id="window" /></Reveal>
        </div>
      </section>

      <section className="section-tight">
        <h2 className="heading-4" style={{ marginBottom: 'var(--s-300)' }}>Quality and specialties</h2>
        <div className="grid grid-3">
          {specialties.map(([Icon, title, text], i) => (
            <Reveal key={title} delay={i * 80} className="card-flat stack-2">
              <Icon size={28} /><h3 className="title-1">{title}</h3><p className="body-6 muted">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export function Gallery() {
  usePageMeta('Gallery', 'Photos of the espresso bar, bakes, window seats and garden tables at Brew & Bean.');
  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <h1 className="heading-2">Gallery</h1>
        <p className="body-3 muted measure">Browse the carousel or scroll through every corner of the cafe.</p>
      </div>
      <Carousel />
      <div className="grid grid-3" style={{ marginTop: 'var(--s-600)' }}>
        {SCENES.map((s, i) => (
          <Reveal as="figure" key={s.id} delay={(i % 3) * 80} className="stack-1">
            <div className="hero-visual" style={{ aspectRatio: '3 / 2' }}><Scene id={s.id} /></div>
            <figcaption className="caption-2 muted">{s.caption}</figcaption>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
