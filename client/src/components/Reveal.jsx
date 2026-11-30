import { useEffect, useMemo, useRef } from 'react';
import { prefersReducedMotion, useReveal } from '../hooks/useReveal.js';

// Rises 32px and fades in once when it enters the viewport.
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, shown] = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

// Large type statement. Each word moves from a muted tone to full color as it crosses a trigger line.
export function TaglineReveal({ text }) {
  const words = useMemo(() => text.split(' '), [text]);
  const refs = useRef([]);
  useEffect(() => {
    const nodes = refs.current.filter(Boolean);
    if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
      nodes.forEach((n) => n.classList.add('lit'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -35% 0px', threshold: 0 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [words]);
  return (
    <p className="tagline">
      {words.map((w, i) => (
        <span key={i}>
          <span className="w" ref={(el) => { refs.current[i] = el; }}>{w}</span>{' '}
        </span>
      ))}
    </p>
  );
}
