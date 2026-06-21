import { Spinner, Alert } from 'react-bootstrap';
import { Inbox } from 'lucide-react';

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="text-center text-muted py-5">
      <Spinner animation="border" variant="success" size="sm" className="me-2" />
      {label}
    </div>
  );
}

/** A single shimmer bar. */
export function Skeleton({ width = '100%', height = 12, className = '', style }) {
  return <span className={`mt-skeleton d-inline-block ${className}`} style={{ width, height, ...style }} />;
}

const SKEL_WIDTHS = ['62%', '48%', '70%', '40%', '55%', '50%', '44%'];

/** Table-shaped skeleton that keeps the real column headers for zero layout shift. */
export function TableSkeleton({ columns, rows = 6 }) {
  return (
    <div className="table-responsive">
      <table className="table mb-0 align-middle">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.className} style={c.width ? { width: c.width } : undefined}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r}>
              {columns.map((c, i) => (
                <td key={c.key} className={c.className}>
                  <Skeleton width={c.key === '_actions' ? 56 : SKEL_WIDTHS[i % SKEL_WIDTHS.length]} height={11} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EmptyState({ message = 'Nothing here yet.', hint, icon }) {
  return (
    <div className="mt-empty">
      <span className="mt-empty-icon">
        {icon ? (typeof icon === 'string' ? <span style={{ fontSize: 20 }}>{icon}</span> : icon) : <Inbox size={20} />}
      </span>
      <span className="mt-empty-title">{message}</span>
      {hint && <span className="mt-empty-sub">{hint}</span>}
    </div>
  );
}

export function ErrorState({ error }) {
  return (
    <Alert variant="danger" className="my-3">
      {error?.response?.data?.error?.message || error?.message || 'Failed to load data.'}
    </Alert>
  );
}
