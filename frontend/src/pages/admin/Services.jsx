import { useState } from 'react';
import { Button, Form, InputGroup, Modal, Row, Col } from 'react-bootstrap';
import { Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import TablePanel from '../../components/TablePanel.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { servicesApi, customersApi, employeesApi } from '../../api/resources.js';
import { serviceSchema } from '../../utils/schemas.js';
import { apiError } from '../../api/client.js';
import { formatMoney, formatDate } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

function ServiceForm({ customers, employees, onClose, onSaved }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: { title: '', description: '', charges: 0, customer: '', assignedTo: '' },
  });
  const mut = useMutation({
    mutationFn: (v) => servicesApi.create(v),
    onSuccess: (doc) => { toast.success(`Service ${doc.status === 'pending' ? 'submitted' : 'created'}`); onSaved(); },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show centered onHide={onClose}>
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Modal.Header closeButton><Modal.Title className="h5">New Service Job</Modal.Title></Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label className="form-label">Title</Form.Label>
              <Form.Control {...register('title')} isInvalid={!!errors.title} />
              <Form.Control.Feedback type="invalid">{errors.title?.message}</Form.Control.Feedback>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Customer</Form.Label>
              <Form.Select {...register('customer')}>
                <option value="">— none —</option>
                {customers.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Assign To</Form.Label>
              <Form.Select {...register('assignedTo')}>
                <option value="">— none —</option>
                {employees.map((e) => <option key={e._id} value={e._id}>{e.name}</option>)}
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Charges</Form.Label>
              <Form.Control type="number" step="0.01" {...register('charges')} isInvalid={!!errors.charges} />
              <Form.Control.Feedback type="invalid">{errors.charges?.message}</Form.Control.Feedback>
            </Col>
            <Col xs={12}>
              <Form.Label className="form-label">Description</Form.Label>
              <Form.Control as="textarea" rows={2} {...register('description')} />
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

export default function Services() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ['services', 'list', debounced, page],
    queryFn: () => servicesApi.list({ search: debounced, page, limit: 15 }),
  });
  const { data: custs } = useQuery({ queryKey: ['customers', 'all'], queryFn: () => customersApi.list({ limit: 200 }) });
  const { data: emps } = useQuery({ queryKey: ['employees', 'all'], queryFn: () => employeesApi.list({ limit: 200 }), enabled: isAdmin });

  const statusMut = useMutation({
    mutationFn: ({ id, jobStatus }) => servicesApi.update(id, { jobStatus }),
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['services'] }); },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <>
      <PageHeader
        title="Services"
        subtitle="Service jobs & repairs"
        actions={<Button variant="success" onClick={() => setShowForm(true)}>+ New Service</Button>}
      />
      <TablePanel
        toolbar={
          <>
            <InputGroup style={{ maxWidth: 280 }}>
              <InputGroup.Text><Search size={15} /></InputGroup.Text>
              <Form.Control placeholder="Search…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </InputGroup>
            {!isLoading && data?.meta?.total != null && (
              <span className="mt-range-chip ms-auto">
                {data.meta.total} record{data.meta.total === 1 ? '' : 's'}
              </span>
            )}
          </>
        }
      >
        <DataTable
          loading={isLoading}
          error={error}
          rows={data?.data || []}
          meta={data?.meta}
          onPage={setPage}
          emptyMessage="No service jobs yet."
          columns={[
          { key: 'serviceNo', header: '#', render: (r) => <strong>{r.serviceNo || '—'}</strong> },
          { key: 'title', header: 'Title' },
          { key: 'customer', header: 'Customer', render: (r) => r.customer?.name || '—' },
          { key: 'assignedTo', header: 'Assigned', render: (r) => r.assignedTo?.name || '—' },
          { key: 'charges', header: 'Charges', render: (r) => formatMoney(r.charges) },
          { key: 'approval', header: 'Approval', render: (r) => <StatusBadge value={r.status} /> },
          {
            key: 'jobStatus',
            header: 'Job',
            render: (r) => (
              <Form.Select
                size="sm"
                value={r.jobStatus || 'open'}
                onChange={(e) => statusMut.mutate({ id: r._id, jobStatus: e.target.value })}
                style={{ minWidth: 130 }}
              >
                {['open', 'in-progress', 'completed', 'cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Form.Select>
            ),
          },
          { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
          ]}
        />
      </TablePanel>

      {showForm && (
        <ServiceForm
          customers={custs?.data || []}
          employees={emps?.data || []}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['services'] }); }}
        />
      )}
    </>
  );
}
