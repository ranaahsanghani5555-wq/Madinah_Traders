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
import { expensesApi, approvalsApi } from '../../api/resources.js';
import { expenseSchema } from '../../utils/schemas.js';
import { apiError } from '../../api/client.js';
import { formatMoney, formatDate } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

function ExpenseForm({ show, onClose, onSaved }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: { category: '', amount: 0, method: 'cash', description: '', reference: '' },
  });
  const mut = useMutation({
    mutationFn: (v) => expensesApi.create({ ...v, amount: Number(v.amount) }),
    onSuccess: (doc) => {
      toast.success(`Expense ${doc.status === 'pending' ? 'submitted' : 'recorded'}`);
      reset();
      onSaved();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show={show} onHide={onClose} centered>
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">New Expense</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col xs={6}>
              <Form.Label className="form-label">Category</Form.Label>
              <Form.Control {...register('category')} placeholder="Rent, Utilities…" isInvalid={!!errors.category} />
              <Form.Control.Feedback type="invalid">{errors.category?.message}</Form.Control.Feedback>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Amount</Form.Label>
              <Form.Control type="number" step="0.01" {...register('amount')} isInvalid={!!errors.amount} />
              <Form.Control.Feedback type="invalid">{errors.amount?.message}</Form.Control.Feedback>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Method</Form.Label>
              <Form.Select {...register('method')}>
                {['cash', 'bank', 'cheque', 'online'].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="form-label">Reference</Form.Label>
              <Form.Control {...register('reference')} />
            </Col>
            <Col xs={12}>
              <Form.Label className="form-label">Description</Form.Label>
              <Form.Control as="textarea" rows={2} {...register('description')} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={onClose} disabled={mut.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="success" disabled={mut.isPending}>
            {mut.isPending ? 'Saving…' : 'Save'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function Expenses() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const debounced = useDebounce(search);
  const [showForm, setShowForm] = useState(false);

  const params = { page, limit: 15, search: debounced, ...(status ? { status } : {}) };
  const { data, isLoading, error } = useQuery({
    queryKey: ['Expense', 'list', params],
    queryFn: () => expensesApi.list(params),
  });

  const act = useMutation({
    mutationFn: ({ action, id, reason }) =>
      action === 'approve' ? approvalsApi.approve('Expense', id) : approvalsApi.reject('Expense', id, reason),
    onSuccess: () => {
      toast.success('Done');
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Operating expenses (feed P&L)"
        actions={
          <Button variant="success" onClick={() => setShowForm(true)}>
            + New Expense
          </Button>
        }
      />
      <TablePanel
        toolbar={
          <>
            <InputGroup style={{ maxWidth: 280 }}>
              <InputGroup.Text><Search size={15} /></InputGroup.Text>
              <Form.Control placeholder="Search expense no…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </InputGroup>
            <Form.Select
              style={{ maxWidth: 150 }}
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Form.Select>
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
          emptyMessage="No expenses yet."
          columns={[
            { key: 'expenseNo', header: '#', render: (r) => <strong>{r.expenseNo}</strong> },
            { key: 'category', header: 'Category' },
            { key: 'amount', header: 'Amount', render: (r) => formatMoney(r.amount) },
            { key: 'method', header: 'Method' },
            { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
            ...(isAdmin
              ? [
                  {
                    key: '_act',
                    header: '',
                    className: 'text-end',
                    render: (r) =>
                      r.status === 'pending' ? (
                        <div className="d-flex gap-1 justify-content-end">
                          <Button size="sm" variant="outline-success" onClick={() => act.mutate({ action: 'approve', id: r._id })}>
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => {
                              const reason = window.prompt('Rejection reason?');
                              if (reason) act.mutate({ action: 'reject', id: r._id, reason });
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : null,
                  },
                ]
              : []),
          ]}
        />
      </TablePanel>

      {showForm && (
        <ExpenseForm show onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['Expense'] }); }} />
      )}
    </>
  );
}
