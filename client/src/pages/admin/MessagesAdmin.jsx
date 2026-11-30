import { ChatCircleText, EnvelopeSimple } from '@phosphor-icons/react';
import { EmptyState, LoadError, SkeletonRows } from '../../components/ui.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { api } from '../../services/api.js';
import { formatDateTime } from '../../utils/format.js';

export default function MessagesAdmin() {
  usePageMeta('Messages');
  const { data, loading, error, reload } = useFetch('/admin/messages', 'admin');
  const toast = useToast();
  const mark = async (m, isRead) => { try { await api.patch(`/admin/messages/${m.id}`, { isRead }, 'admin'); reload(); } catch (err) { toast(err.message, 'error'); } };
  const remove = async (m) => { if (!window.confirm('Delete this message?')) return; try { await api.del(`/admin/messages/${m.id}`, 'admin'); toast('Message deleted'); reload(); } catch (err) { toast(err.message, 'error'); } };
  return (
    <div className="stack-3">
      <div className="stack-1"><h1 className="heading-4">Messages</h1><p className="body-6 muted">Submissions from the contact form.</p></div>
      {loading ? <SkeletonRows /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState icon={ChatCircleText} title="No messages yet" text="Contact form submissions will show up here." /> : (
        <div className="stack-2">{data.map((m) => (
          <article key={m.id} className="list-item">
            <div className="row-between"><div className="row"><h2 className="title-2">{m.subject || 'No subject'}</h2>{!m.is_read && <span className="badge info">New</span>}</div><span className="caption-2 muted">{formatDateTime(m.created_at)}</span></div>
            <p className="caption-1 muted">{m.name} · {m.email}{m.phone ? ` · ${m.phone}` : ''}</p>
            <p className="body-3" style={{ whiteSpace: 'pre-wrap' }}>{m.message}</p>
            <div className="row">
              <a className="btn btn-primary btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message to Brew & Bean'}`)}`} onClick={() => !m.is_read && mark(m, true)}><EnvelopeSimple size={16} /> Reply by email</a>
              <button className="btn btn-secondary btn-sm" onClick={() => mark(m, !m.is_read)}>{m.is_read ? 'Mark as unread' : 'Mark as read'}</button>
              <button className="btn btn-danger btn-sm" onClick={() => remove(m)}>Delete</button>
            </div>
          </article>))}</div>
      )}
    </div>
  );
}
