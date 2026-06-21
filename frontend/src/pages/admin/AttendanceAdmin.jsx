import { useState } from 'react';
import { Form, Row, Col, Button, Modal } from 'react-bootstrap';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { attendanceApi, employeesApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { formatDate, formatDateTime } from '../../utils/format.js';

function MarkModal({ employees, defaultDate, onClose, onSaved }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { employee: '', date: defaultDate, status: 'present', notes: '' },
  });
  const mut = useMutation({
    mutationFn: (v) => attendanceApi.upsert(v),
    onSuccess: () => { toast.success('Attendance saved'); onSaved(); },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show centered onHide={onClose}>
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Mark Attendance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label className="form-label">Employee</Form.Label>
              <Form.Select {...register('employee')}>
                <option value="">— select —</option>
                {employees.map((e) => (
                  <option key={e._id} value={e._id}>{e.name}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Date</Form.Label>
              <Form.Control type="date" {...register('date')} />
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Status</Form.Label>
              <Form.Select {...register('status')}>
                {['present', 'absent', 'leave', 'half-day'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={12}>
              <Form.Label className="form-label">Notes</Form.Label>
              <Form.Control {...register('notes')} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={onClose} disabled={mut.isPending}>Cancel</Button>
          <Button type="submit" variant="success" disabled={mut.isPending}>Save</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function AttendanceAdmin() {
  const qc = useQueryClient();
  const todayStr = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(todayStr);
  const [employee, setEmployee] = useState('');
  const [showMark, setShowMark] = useState(false);
  const [page, setPage] = useState(1);

  const { data: emps } = useQuery({ queryKey: ['employees', 'all'], queryFn: () => employeesApi.list({ limit: 200 }) });
  const params = { date: date || undefined, employee: employee || undefined, page, limit: 20 };
  const { data, isLoading, error } = useQuery({
    queryKey: ['attendance', 'admin', params],
    queryFn: () => attendanceApi.list(params),
  });

  return (
    <>
      <PageHeader
        title="Attendance"
        subtitle="Daily attendance grid"
        actions={
          <Button variant="success" className="d-inline-flex align-items-center gap-1" onClick={() => setShowMark(true)}>
            <Plus size={16} /> Mark / Edit
          </Button>
        }
      />
      <Row className="g-2 mb-3" style={{ maxWidth: 560 }}>
        <Col xs={6}>
          <Form.Control type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />
        </Col>
        <Col xs={6}>
          <Form.Select value={employee} onChange={(e) => { setEmployee(e.target.value); setPage(1); }}>
            <option value="">All employees</option>
            {(emps?.data || []).map((e) => (
              <option key={e._id} value={e._id}>{e.name}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      <DataTable
        loading={isLoading}
        error={error}
        rows={data?.data || []}
        meta={data?.meta}
        onPage={setPage}
        emptyMessage="No attendance records for this filter."
        columns={[
          { key: 'employee', header: 'Employee', render: (r) => r.employee?.name || '—' },
          { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
          { key: 'checkIn', header: 'In', render: (r) => (r.checkIn ? formatDateTime(r.checkIn) : '—') },
          { key: 'checkOut', header: 'Out', render: (r) => (r.checkOut ? formatDateTime(r.checkOut) : '—') },
          { key: 'workedHours', header: 'Hours', render: (r) => r.workedHours || 0 },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
        ]}
      />

      {showMark && (
        <MarkModal
          employees={emps?.data || []}
          defaultDate={date}
          onClose={() => setShowMark(false)}
          onSaved={() => { setShowMark(false); qc.invalidateQueries({ queryKey: ['attendance'] }); }}
        />
      )}
    </>
  );
}
