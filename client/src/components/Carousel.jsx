import { useCallback, useEffect, useState } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { prefersReducedMotion } from '../hooks/useReveal.js';
import { Scene, SCENES } from './Art.jsx';

// Image carousel with buttons, dots, keyboard arrows and a gentle autoplay that pauses on hover or focus.
export function Carousel({ interval = 5500 }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = SCENES.length;
  const go = useCallback((i) => setIndex((i + count) % count), [count]);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(t);
  }, [paused, count, interval]);

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Cafe photo gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(index - 1); if (e.key === 'ArrowRight') go(index + 1); }}
    >
      <div className="carousel-view">
        <div className="carousel-track" style={{ transform: `translateX(-${index * 100}%)` }} aria-live={paused ? 'polite' : 'off'}>
          {SCENES.map((s, i) => (
            <div className="carousel-slide" key={s.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index}>
              <Scene id={s.id} />
              <span className="carousel-caption">{s.title}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="carousel-controls">
        <div className="dots">
          {SCENES.map((s, i) => (
            <button key={s.id} className="dot" aria-label={`Show ${s.title}`} aria-current={i === index} onClick={() => go(i)} />
          ))}
        </div>
        <div className="row">
          <button className="icon-btn" aria-label="Previous photo" onClick={() => go(index - 1)}><CaretLeft size={20} /></button>
          <button className="icon-btn" aria-label="Next photo" onClick={() => go(index + 1)}><CaretRight size={20} /></button>
        </div>
      </div>
    </div>
  );
}
