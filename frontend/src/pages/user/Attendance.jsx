import { Button, Card, Row, Col } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { LogIn, LogOut } from 'lucide-react';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { attendanceApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { formatDate, formatDateTime } from '../../utils/format.js';

export default function Attendance() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ['attendance', 'me'], queryFn: () => attendanceApi.me() });
  const today = data?.today;

  const inMut = useMutation({
    mutationFn: () => attendanceApi.checkIn(),
    onSuccess: () => { toast.success('Checked in'); qc.invalidateQueries({ queryKey: ['attendance', 'me'] }); },
    onError: (e) => toast.error(apiError(e)),
  });
  const outMut = useMutation({
    mutationFn: () => attendanceApi.checkOut(),
    onSuccess: () => { toast.success('Checked out'); qc.invalidateQueries({ queryKey: ['attendance', 'me'] }); },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <>
      <PageHeader title="My Attendance" subtitle="Check in / out and view your records" />
      <Card className="mb-3">
        <Card.Body>
          <Row className="align-items-center g-3">
            <Col md={3}>
              <div className="text-muted small">Today</div>
              <div className="fw-semibold">{formatDate(new Date())}</div>
            </Col>
            <Col md={3}>
              <div className="text-muted small">Check In</div>
              <div>{today?.checkIn ? formatDateTime(today.checkIn) : '—'}</div>
            </Col>
            <Col md={3}>
              <div className="text-muted small">Check Out</div>
              <div>{today?.checkOut ? formatDateTime(today.checkOut) : '—'}</div>
            </Col>
            <Col md={3} className="d-flex gap-2 justify-content-md-end">
              <Button variant="success" className="d-inline-flex align-items-center gap-1" disabled={inMut.isPending || (today && today.checkIn)} onClick={() => inMut.mutate()}>
                <LogIn size={16} /> Check In
              </Button>
              <Button variant="outline-danger" className="d-inline-flex align-items-center gap-1" disabled={outMut.isPending || !today?.checkIn || today?.checkOut} onClick={() => outMut.mutate()}>
                <LogOut size={16} /> Check Out
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <DataTable
        loading={isLoading}
        rows={data?.records || []}
        meta={null}
        onPage={() => {}}
        emptyMessage="No attendance records yet."
        columns={[
          { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
          { key: 'checkIn', header: 'In', render: (r) => (r.checkIn ? formatDateTime(r.checkIn) : '—') },
          { key: 'checkOut', header: 'Out', render: (r) => (r.checkOut ? formatDateTime(r.checkOut) : '—') },
          { key: 'workedHours', header: 'Hours', render: (r) => r.workedHours || 0 },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
        ]}
      />
    </>
  );
}
