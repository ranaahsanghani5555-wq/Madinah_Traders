import { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import TransactionDetailModal from '../../components/TransactionDetailModal.jsx';
import { approvalsApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { TXN_REGISTRY } from '../../utils/txnRegistry.js';
import { formatMoney, formatDateTime } from '../../utils/format.js';

export default function Approvals() {
  const [type, setType] = useState('');
  const [detail, setDetail] = useState(null); // { model, id }

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['approvals', type],
    queryFn: () => approvalsApi.queue({ type: type || undefined }),
    refetchInterval: 15000,
  });

  return (
    <>
      <PageHeader
        title="Approvals Queue"
        subtitle="Pending employee submissions awaiting review"
        actions={<span className="mt-pill mt-pill-warning" style={{ fontSize: '0.8rem' }}>{data?.meta?.total ?? 0} pending</span>}
      />

      <Form.Select style={{ maxWidth: 220 }} className="mb-3" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">All types</option>
        {Object.keys(TXN_REGISTRY).map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </Form.Select>

      <DataTable
        loading={isLoading}
        error={error}
        rows={data?.data || []}
        meta={null}
        onPage={() => {}}
        rowKey="_id"
        emptyMessage="Nothing pending — all caught up."
        columns={[
          { key: '_model', header: 'Type', render: (r) => <span className="mt-pill mt-pill-secondary">{r._model}</span> },
          {
            key: 'number',
            header: '#',
            render: (r) => r[TXN_REGISTRY[r._model]?.numberField] || String(r._id).slice(-6),
          },
          { key: 'submittedBy', header: 'By', render: (r) => r.submittedBy?.name || '—' },
          {
            key: 'amount',
            header: 'Amount',
            render: (r) => (r.grandTotal != null ? formatMoney(r.grandTotal) : r.amount != null ? formatMoney(r.amount) : '—'),
          },
          { key: 'submittedAt', header: 'Submitted', render: (r) => formatDateTime(r.submittedAt) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
          {
            key: '_view',
            header: '',
            className: 'text-end',
            render: (r) => (
              <Button size="sm" variant="outline-primary" onClick={() => setDetail({ model: r._model, id: r._id })}>
                Review
              </Button>
            ),
          },
        ]}
      />

      {detail && TXN_REGISTRY[detail.model]?.lineItems && (
        <TransactionDetailModal
          show
          modelName={detail.model}
          id={detail.id}
          api={TXN_REGISTRY[detail.model].api}
          numberField={TXN_REGISTRY[detail.model].numberField}
          partyLabel={TXN_REGISTRY[detail.model].partyLabel}
          onClose={() => {
            setDetail(null);
            refetch();
          }}
        />
      )}

      {detail && !TXN_REGISTRY[detail.model]?.lineItems && (
        <SimpleApproveModal
          model={detail.model}
          id={detail.id}
          onClose={() => {
            setDetail(null);
            refetch();
          }}
        />
      )}
    </>
  );
}

// For non-line-item docs (Payment, Expense, Customer): approve/reject directly.
function SimpleApproveModal({ model, id, onClose }) {
  const qc = useQueryClient();
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const approve = useMutation({
    mutationFn: () => approvalsApi.approve(model, id),
    onSuccess: () => {
      toast.success(`${model} approved`);
      qc.invalidateQueries();
      onClose();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  const reject = useMutation({
    mutationFn: () => approvalsApi.reject(model, id, reason),
    onSuccess: () => {
      toast.success(`${model} rejected`);
      qc.invalidateQueries();
      onClose();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show centered onHide={onClose}>
      <Modal.Header closeButton>
        <Modal.Title className="h5">Review {model}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Approve or reject this {model.toLowerCase()}?
        {rejecting && (
          <Form.Control className="mt-2" placeholder="Rejection reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        )}
      </Modal.Body>
      <Modal.Footer>
        {!rejecting ? (
          <Button variant="outline-danger" onClick={() => setRejecting(true)}>
            Reject
          </Button>
        ) : (
          <Button variant="danger" disabled={!reason || reject.isPending} onClick={() => reject.mutate()}>
            Confirm Reject
          </Button>
        )}
        <Button variant="success" disabled={approve.isPending} onClick={() => approve.mutate()}>
          Approve
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
