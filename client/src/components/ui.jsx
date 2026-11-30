import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Warning, X } from '@phosphor-icons/react';
import { label, tone } from '../utils/format.js';

export const Brand = ({ to = '/', name = 'Brew & Bean' }) => (
  <Link to={to} className="brand" aria-label={`${name} home`}>
    <span className="brand-mark"><Coffee size={20} weight="bold" /></span>
    <span>{name}</span>
  </Link>
);

export const StatusBadge = ({ status }) => <span className={`badge ${tone(status)}`}>{label(status)}</span>;

export function Field({ label: text, error, hint, htmlFor, children, className = '' }) {
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={htmlFor}>{text}</label>
      {children}
      {error ? <span className="field-error" id={`${htmlFor}-error`} role="alert">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}

export const FormError = ({ message }) =>
  message ? <div className="notice error" role="alert"><Warning size={20} weight="bold" /><span>{message}</span></div> : null;

export function Skeleton({ height = 96, className = '' }) {
  return <div className={`skeleton ${className}`} style={{ height }} aria-hidden="true" />;
}

export function SkeletonGrid({ count = 8, height = 280 }) {
  return (
    <div className="menu-grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} height={height} />)}
    </div>
  );
}

export function SkeletonRows({ rows = 4, height = 72 }) {
  return (
    <div className="stack-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} height={height} />)}
    </div>
  );
}

export function EmptyState({ icon: Icon = Coffee, title, text, action }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Icon size={24} /></span>
      <h3 className="title-1">{title}</h3>
      {text && <p className="body-6 muted measure">{text}</p>}
      {action}
    </div>
  );
}

export function LoadError({ message, onRetry }) {
  return (
    <div className="empty">
      <span className="empty-icon"><Warning size={24} /></span>
      <h3 className="title-1">This did not load</h3>
      <p className="body-6 muted">{message}</p>
      {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const first = ref.current && ref.current.querySelector('input, select, textarea, button');
    if (first) first.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      if (previous && previous.focus) previous.focus();
    };
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="row-between" style={{ marginBottom: 'var(--s-200)' }}>
          <h2 className="heading-5">{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionHead({ title, text, action }) {
  return (
    <div className="row-between" style={{ marginBottom: 'var(--s-400)', alignItems: 'flex-end' }}>
      <div className="stack-1 measure">
        <h2 className="heading-3">{title}</h2>
        {text && <p className="body-3 muted">{text}</p>}
      </div>
      {action}
    </div>
  );
}
