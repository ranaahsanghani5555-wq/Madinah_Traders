import { Dropdown, Badge } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Bell, Inbox, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { notificationsApi } from '../api/resources.js';
import { formatDateTime } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';

const META = {
  'approval-request': { Icon: Inbox, tint: 'blue' },
  'approval-result': { Icon: CheckCircle2, tint: 'emerald' },
  'low-stock': { Icon: AlertTriangle, tint: 'amber' },
  system: { Icon: Info, tint: 'slate' },
};

export default function NotificationBell() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const { data } = useQuery({
    queryKey: ['notifications', 'bell'],
    queryFn: () => notificationsApi.list({ limit: 8 }),
    refetchInterval: 20000,
  });
  const unread = data?.meta?.unread || 0;

  const readMut = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
  const allMut = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <Dropdown align="end">
      <Dropdown.Toggle
        variant="outline-secondary"
        size="sm"
        id="notif-bell"
        className="position-relative d-flex align-items-center"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
      >
        <Bell size={16} />
        {unread > 0 && (
          <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle" style={{ fontSize: '0.6rem' }} aria-hidden="true">
            {unread}
          </Badge>
        )}
      </Dropdown.Toggle>
      <Dropdown.Menu style={{ width: 340, maxHeight: 420, overflowY: 'auto' }}>
        <div className="d-flex justify-content-between align-items-center px-3 py-1">
          <strong className="small">Notifications</strong>
          {unread > 0 && (
            <button className="btn btn-link btn-sm p-0" onClick={() => allMut.mutate()}>
              Mark all read
            </button>
          )}
        </div>
        <Dropdown.Divider className="my-1" />
        {!data?.data?.length && <div className="text-muted small px-3 py-3 text-center">No notifications</div>}
        {(data?.data || []).map((n) => {
          const { Icon, tint } = META[n.type] || META.system;
          return (
            <div
              key={n._id}
              className={`mt-notif-row mt-notif-row-sm small cursor-pointer ${n.isRead ? '' : 'mt-unread'}`}
              onClick={() => {
                if (!n.isRead) readMut.mutate(n._id);
              }}
            >
              <span className={`mt-notif-chip mt-tint-${tint}`}>
                <Icon size={15} />
              </span>
              <div className="flex-grow-1 min-w-0">
                <div className="fw-semibold text-truncate">{n.title}</div>
                <div className="text-muted">{n.message}</div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>{formatDateTime(n.createdAt)}</div>
              </div>
            </div>
          );
        })}
        <Dropdown.Divider className="my-1" />
        <Dropdown.Item onClick={() => navigate(isAdmin ? '/admin/notifications' : '/app/notifications')}>
          View all
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
