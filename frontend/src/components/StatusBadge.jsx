import { Badge } from 'react-bootstrap';

const MAP = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  paid: 'success',
  partial: 'info',
  unpaid: 'secondary',
  open: 'primary',
  fulfilled: 'success',
  cancelled: 'secondary',
  'in-progress': 'info',
  completed: 'success',
  present: 'success',
  absent: 'danger',
  leave: 'secondary',
  'half-day': 'warning',
  active: 'success',
  inactive: 'secondary',
  new: 'primary',
  read: 'info',
  resolved: 'success',
};

export default function StatusBadge({ value }) {
  if (value === undefined || value === null) return <span className="text-muted">—</span>;
  const key = String(value).toLowerCase();
  return (
    <Badge bg={MAP[key] || 'secondary'} className="text-uppercase" style={{ fontSize: '0.7rem' }}>
      {String(value)}
    </Badge>
  );
}

export function BoolBadge({ value, trueText = 'Active', falseText = 'Inactive' }) {
  return (
    <Badge bg={value ? 'success' : 'secondary'} style={{ fontSize: '0.7rem' }}>
      {value ? trueText : falseText}
    </Badge>
  );
}
