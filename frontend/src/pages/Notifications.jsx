import { Button, Card } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Inbox, CheckCircle2, AlertTriangle, Info, Bell } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import { LoadingState, EmptyState } from '../components/States.jsx';
import { notificationsApi } from '../api/resources.js';
import { formatDateTime } from '../utils/format.js';

const META = {
  'approval-request': { Icon: Inbox, tint: 'blue' },
  'approval-result': { Icon: CheckCircle2, tint: 'emerald' },
  'low-stock': { Icon: AlertTriangle, tint: 'amber' },
  system: { Icon: Info, tint: 'slate' },
};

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
        <Card>
          <EmptyState message="No notifications" hint="You're all caught up." icon={<Bell size={20} />} />
        </Card>
      ) : (
        <Card>
          <div className="mt-card-pad d-flex flex-column">
            {data.data.map((n) => {
              const { Icon, tint } = META[n.type] || META.system;
              return (
                <div key={n._id} className={`mt-notif-row ${n.isRead ? '' : 'mt-unread'}`}>
                  <span className={`mt-notif-chip mt-tint-${tint}`}>
                    <Icon size={16} />
                  </span>
                  <div className="flex-grow-1 min-w-0">
                    <div className="fw-semibold small d-flex align-items-center gap-2">
                      {n.title}
                      {!n.isRead && <span className="mt-pill mt-pill-success" style={{ fontSize: '0.62rem' }}>new</span>}
                    </div>
                    <div className="text-muted small">{n.message}</div>
                    <div className="text-muted" style={{ fontSize: '0.72rem' }}>{formatDateTime(n.createdAt)}</div>
                  </div>
                  {!n.isRead && (
                    <button type="button" className="mt-linkbtn" onClick={() => readMut.mutate(n._id)}>
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </>
  );
}
