import { useState } from 'react';
import { Form, Row, Col } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import { auditApi } from '../../api/resources.js';
import { formatDateTime } from '../../utils/format.js';

const ACTION_COLOR = {
  create: 'success', update: 'info', delete: 'danger', approve: 'success', reject: 'warning', login: 'secondary', logout: 'secondary',
};

export default function AuditLogs() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const [model, setModel] = useState('');

  const params = { page, limit: 25, action: action || undefined, model: model || undefined };
  const { data, isLoading, error } = useQuery({
    queryKey: ['audit', params],
    queryFn: () => auditApi.list(params),
  });

  return (
    <>
      <PageHeader title="Audit Logs" subtitle="System activity trail" />
      <Row className="g-2 mb-3" style={{ maxWidth: 520 }}>
        <Col xs={6}>
          <Form.Select value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
            <option value="">All actions</option>
            {['create', 'update', 'delete', 'approve', 'reject', 'login', 'logout'].map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </Form.Select>
        </Col>
        <Col xs={6}>
          <Form.Control placeholder="Filter by model (e.g. Sale)" value={model} onChange={(e) => { setModel(e.target.value); setPage(1); }} />
        </Col>
      </Row>

      <DataTable
        loading={isLoading}
        error={error}
        rows={data?.data || []}
        meta={data?.meta}
        onPage={setPage}
        emptyMessage="No audit entries."
        columns={[
          { key: 'createdAt', header: 'When', render: (r) => formatDateTime(r.createdAt) },
          { key: 'user', header: 'User', render: (r) => r.user?.name || 'System' },
          { key: 'action', header: 'Action', render: (r) => <span className={`mt-pill mt-pill-${ACTION_COLOR[r.action] || 'secondary'} text-uppercase`} style={{ fontSize: '0.7rem' }}>{r.action}</span> },
          { key: 'model', header: 'Entity', render: (r) => r.entity?.model || '—' },
          { key: 'description', header: 'Description', render: (r) => <span className="small">{r.description || '—'}</span> },
        ]}
      />
    </>
  );
}
