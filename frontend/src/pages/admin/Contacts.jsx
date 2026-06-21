import { useState } from 'react';
import { Button, Form, Modal, Row, Col } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { contactsApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { formatDateTime } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

function ContactForm({ onClose, onSaved }) {
  const { register, handleSubmit } = useForm({ defaultValues: { name: '', type: 'inquiry', message: '' } });
  const mut = useMutation({
    mutationFn: (v) => contactsApi.create(v),
    onSuccess: () => { toast.success('Contact saved'); onSaved(); },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show centered onHide={onClose}>
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Modal.Header closeButton><Modal.Title className="h5">New Contact</Modal.Title></Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Name</Form.Label>
              <Form.Control {...register('name')} />
            </Col>
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Type</Form.Label>
              <Form.Select {...register('type')}>
                {['inquiry', 'complaint', 'feedback'].map((t) => <option key={t} value={t}>{t}</option>)}
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Phone</Form.Label>
              <Form.Control {...register('phone')} />
            </Col>
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Email</Form.Label>
              <Form.Control type="email" {...register('email')} />
            </Col>
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Subject</Form.Label>
              <Form.Control {...register('subject')} />
            </Col>
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Message</Form.Label>
              <Form.Control as="textarea" rows={3} {...register('message')} />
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

export default function Contacts() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['contacts', 'list'],
    queryFn: () => contactsApi.list({ limit: 100 }),
  });
  const statusMut = useMutation({
    mutationFn: ({ id, status }) => contactsApi.updateStatus(id, status),
    onSuccess: () => { toast.success('Updated'); qc.invalidateQueries({ queryKey: ['contacts'] }); },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <>
      <PageHeader
        title="Contacts"
        subtitle="Inquiries, complaints & feedback"
        actions={<Button variant="success" onClick={() => setShowForm(true)}>+ New Contact</Button>}
      />
      <DataTable
        loading={isLoading}
        error={error}
        rows={data?.data || []}
        meta={data?.meta}
        onPage={() => {}}
        emptyMessage="No contacts yet."
        columns={[
          { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
          {
            key: 'type',
            header: 'Type',
            render: (r) => (
              <span
                className={`mt-pill text-capitalize ${
                  r.type === 'complaint' ? 'mt-pill-danger' : r.type === 'feedback' ? 'mt-pill-info' : 'mt-pill-secondary'
                }`}
              >
                {r.type}
              </span>
            ),
          },
          { key: 'subject', header: 'Subject' },
          { key: 'message', header: 'Message', render: (r) => <span className="text-muted small">{r.message?.slice(0, 60)}</span> },
          { key: 'createdAt', header: 'When', render: (r) => formatDateTime(r.createdAt) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
          ...(isAdmin
            ? [{
                key: '_act',
                header: '',
                className: 'text-end',
                render: (r) => (
                  <Form.Select size="sm" value={r.status} onChange={(e) => statusMut.mutate({ id: r._id, status: e.target.value })} style={{ minWidth: 120 }}>
                    {['new', 'read', 'resolved'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </Form.Select>
                ),
              }]
            : []),
        ]}
      />
      {showForm && <ContactForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['contacts'] }); }} />}
    </>
  );
}
