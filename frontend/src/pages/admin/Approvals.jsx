import { useState } from 'react';
import { Button, Form, Modal } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import TransactionDetailModal from '../../components/TransactionDetailModal.jsx';
import { LoadingState } from '../../components/States.jsx';
import { approvalsApi } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { TXN_REGISTRY } from '../../utils/txnRegistry.js';
import { formatMoney, formatDateTime } from '../../utils/format.js';

const PAGE_SIZE = 15;

export default function Approvals() {
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null); // { model, id }

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['approvals', type],
    queryFn: () => approvalsApi.queue({ type: type || undefined }),
    refetchInterval: 15000,
  });

  // The queue merges every doc type into one response, so paginate in memory.
  const allRows = data?.data || [];
  const pages = Math.ceil(allRows.length / PAGE_SIZE) || 1;
  const safePage = Math.min(page, pages);
  const rows = allRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const meta = { page: safePage, pages, total: allRows.length };

  return (
    <>
      <PageHeader
        title="Approvals Queue"
        subtitle="Pending employee submissions awaiting review"
        actions={<span className="mt-pill mt-pill-warning" style={{ fontSize: '0.8rem' }}>{data?.meta?.total ?? 0} pending</span>}
      />

      <Form.Select style={{ maxWidth: 220 }} className="mb-3" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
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
        rows={rows}
        meta={meta}
        onPage={setPage}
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

// Renders the key fields of a non-line-item doc so the reviewer isn't approving blind.
function SimpleDetails({ model, doc }) {
  if (!doc) return null;
  const rows = [];
  if (model === 'Customer') {
    rows.push(['Name', doc.name], ['Phone', doc.phone || '—'], ['Type', doc.type || '—'], ['City', doc.city || '—']);
  } else if (model === 'Payment') {
    rows.push(
      ['Type', doc.type === 'received' ? 'Received' : 'Paid'],
      ['Amount', formatMoney(doc.amount)],
      ['Method', doc.method || '—'],
      ['Reference', doc.reference || '—'],
    );
  } else if (model === 'Expense') {
    rows.push(['Category', doc.category || '—'], ['Amount', formatMoney(doc.amount)], ['Method', doc.method || '—'], ['Description', doc.description || '—']);
  }
  return (
    <div className="mt-2 mb-1">
      {rows.map(([label, value]) => (
        <div key={label} className="d-flex justify-content-between py-1 border-bottom">
          <span className="text-muted small">{label}</span>
          <span className="fw-semibold small text-end">{value}</span>
        </div>
      ))}
    </div>
  );
}

// For non-line-item docs (Payment, Expense, Customer): show details, approve/reject directly.
function SimpleApproveModal({ model, id, onClose }) {
  const qc = useQueryClient();
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const { data: doc, isLoading } = useQuery({
    queryKey: [model, id],
    queryFn: () => TXN_REGISTRY[model].api.get(id),
  });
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
        {isLoading ? <LoadingState /> : <SimpleDetails model={model} doc={doc} />}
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
