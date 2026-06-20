import { Spinner, Alert } from 'react-bootstrap';

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="text-center text-muted py-5">
      <Spinner animation="border" variant="success" size="sm" className="me-2" />
      {label}
    </div>
  );
}

export function EmptyState({ message = 'Nothing here yet.', icon = '📭' }) {
  return (
    <div className="text-center text-muted py-5">
      <div style={{ fontSize: 36 }}>{icon}</div>
      <div className="mt-2">{message}</div>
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
