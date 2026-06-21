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
  'in stock': 'success',
  low: 'warning',
  'out of stock': 'danger',
  new: 'primary',
  read: 'info',
  resolved: 'success',
};

export default function StatusBadge({ value }) {
  if (value === undefined || value === null) return <span className="text-muted">—</span>;
  const key = String(value).toLowerCase();
  const tone = MAP[key] || 'secondary';
  return (
    <Badge bg="" className={`mt-pill mt-pill-${tone} text-uppercase`} style={{ fontSize: '0.7rem' }}>
      {String(value)}
    </Badge>
  );
}

export function BoolBadge({ value, trueText = 'Active', falseText = 'Inactive' }) {
  const tone = value ? 'success' : 'secondary';
  return (
    <Badge bg="" className={`mt-pill mt-pill-${tone}`} style={{ fontSize: '0.7rem' }}>
      {value ? trueText : falseText}
    </Badge>
  );
}
