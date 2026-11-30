import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChatCircleText } from '@phosphor-icons/react';
import { RatingInput, Stars } from '../../components/Rating.jsx';
import { EmptyState, Field, FormError, LoadError, SkeletonRows } from '../../components/ui.jsx';
import { useCustomerAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate } from '../../utils/format.js';

export function ReviewForm({ onDone }) {
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!rating) next.rating = 'Choose a rating from 1 to 5.';
    if (comment.trim().length < 10) next.comment = 'Write at least 10 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true); setFormError('');
    try {
      const r = await api.post('/reviews', { rating, comment }, 'customer');
      toast(r.message);
      setRating(0); setComment('');
      if (onDone) onDone();
    } catch (err) { setFormError(err.message); setErrors(err.fields || {}); } finally { setBusy(false); }
  };
  return (
    <form className="stack-2" onSubmit={submit} noValidate>
      <FormError message={formError} />
      <Field label="Your rating" htmlFor="rv-rating" error={errors.rating}><RatingInput id="rv-rating" value={rating} onChange={setRating} /></Field>
      <Field label="Your review" htmlFor="rv-comment" error={errors.comment} hint="Reviews appear after our team approves them."><textarea id="rv-comment" className="textarea" maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Sending' : 'Submit review'}</button>
    </form>
  );
}

export default function Reviews() {
  usePageMeta('Reviews', 'Read what guests say about Brew & Bean and share your own rating.');
  const { data, loading, error, reload } = useFetch('/reviews');
  const { user } = useCustomerAuth();
  return (
    <div className="container page-top" style={{ paddingBottom: 'var(--s-400)' }}>
      <div className="stack-2" style={{ marginBottom: 'var(--s-400)' }}>
        <h1 className="heading-2">Guest reviews</h1>
        {data && data.stats.count > 0 && <p className="row body-3 muted"><Stars value={data.stats.average} size={20} /> {data.stats.average} out of 5 from {data.stats.count} reviews</p>}
      </div>
      <div className="two-col">
        <div>
          {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : data.reviews.length === 0 ? (
            <EmptyState icon={ChatCircleText} title="No reviews yet" text="Be the first to share how your visit went." />
          ) : (
            <div className="stack-2">
              {data.reviews.map((r) => (
                <article key={r.id} className="review-card">
                  <div className="row-between"><Stars value={r.rating} /><span className="caption-2 muted">{formatDate(r.created_at)}</span></div>
                  <p className="body-3">{r.comment}</p>
                  <p className="caption-1 muted">{r.name}</p>
                </article>
              ))}
            </div>
          )}
        </div>
        <aside className="card sticky stack-2">
          <h2 className="heading-6">Leave a review</h2>
          {user ? <ReviewForm /> : (
            <>
              <p className="body-6 muted">Sign in so we know the review comes from a real guest.</p>
              <Link to="/login?next=/reviews" className="btn btn-primary">Sign in to review</Link>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
