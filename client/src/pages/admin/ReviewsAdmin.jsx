import { Star } from '@phosphor-icons/react';
import { Stars } from '../../components/Rating.jsx';
import { EmptyState, LoadError, SkeletonRows, StatusBadge } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDate } from '../../utils/format.js';

export default function ReviewsAdmin() {
  usePageMeta('Reviews');
  const { data, loading, error, reload } = useFetch('/admin/reviews', 'admin');
  const toast = useToast();
  const setStatus = async (r, status) => { try { await api.patch(`/admin/reviews/${r.id}`, { status }, 'admin'); toast(`Review ${status}`); reload(); } catch (err) { toast(err.message, 'error'); } };
  const remove = async (r) => { if (!window.confirm('Remove this review permanently?')) return; try { await api.del(`/admin/reviews/${r.id}`, 'admin'); toast('Review removed'); reload(); } catch (err) { toast(err.message, 'error'); } };
  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Reviews</h1><p className="body-6 muted">Only approved reviews appear on the website. Pending reviews are listed first.</p></div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={Star} title="No reviews yet" text="Reviews from signed in customers will appear here for moderation." /> : (
        <div className="stack-2">{data.map((r) => (
          <article key={r.id} className="list-item">
            <div className="row-between"><div className="row"><Stars value={r.rating} /><span className="body-4">{r.name}</span><StatusBadge status={r.status} /></div><span className="caption-2 muted">{formatDate(r.created_at.slice(0, 10))}</span></div>
            <p className="body-3">{r.comment}</p>
            <div className="row">
              {r.status !== 'approved' && <button className="btn btn-primary btn-sm" onClick={() => setStatus(r, 'approved')}>Approve</button>}
              {r.status !== 'rejected' && <button className="btn btn-secondary btn-sm" onClick={() => setStatus(r, 'rejected')}>Hide</button>}
              <button className="btn btn-danger btn-sm" onClick={() => remove(r)}>Remove</button>
            </div>
          </article>))}</div>
      )}
    </div>
  );
}
