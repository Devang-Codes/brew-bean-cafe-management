import { useState } from 'react';
import { Star } from '@phosphor-icons/react';

export function Stars({ value = 0, size = 16 }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={size} weight={n <= Math.round(value) ? 'fill' : 'regular'} />)}
    </span>
  );
}

export function RatingInput({ value, onChange, id }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="rating-input" role="radiogroup" aria-label="Rating" id={id} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= (hover || value) ? 'on' : ''} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)}
        >
          <Star size={28} weight={n <= (hover || value) ? 'fill' : 'regular'} />
        </button>
      ))}
    </div>
  );
}
