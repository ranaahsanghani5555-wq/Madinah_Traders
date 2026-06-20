import { Button, Card, Badge } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import PageHeader from '../components/PageHeader.jsx';
import { LoadingState, EmptyState } from '../components/States.jsx';
import { notificationsApi } from '../api/resources.js';
import { formatDateTime } from '../utils/format.js';

const ICON = { 'approval-request': '📥', 'approval-result': '✅', 'low-stock': '⚠️', system: 'ℹ️' };

export default function Notifications() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications', 'page'],
    queryFn: () => notificationsApi.list({ limit: 100 }),
  });
  const readMut = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const allMut = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${data?.meta?.unread || 0} unread`}
        actions={
          <Button variant="outline-secondary" size="sm" onClick={() => allMut.mutate()} disabled={!data?.meta?.unread}>
            Mark all read
          </Button>
        }
      />
      {isLoading ? (
        <LoadingState />
      ) : !data?.data?.length ? (
        <EmptyState message="No notifications." icon="🔔" />
      ) : (
        <div className="d-flex flex-column gap-2">
          {data.data.map((n) => (
            <Card key={n._id} className={n.isRead ? '' : 'border-success'}>
              <Card.Body className="py-2 d-flex gap-3 align-items-start">
                <span style={{ fontSize: 22 }}>{ICON[n.type] || 'ℹ️'}</span>
                <div className="flex-grow-1">
                  <div className="fw-semibold">
                    {n.title} {!n.isRead && <Badge bg="success">new</Badge>}
                  </div>
                  <div className="text-muted small">{n.message}</div>
                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>{formatDateTime(n.createdAt)}</div>
                </div>
                {!n.isRead && (
                  <Button size="sm" variant="link" onClick={() => readMut.mutate(n._id)}>
                    Mark read
                  </Button>
                )}
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
