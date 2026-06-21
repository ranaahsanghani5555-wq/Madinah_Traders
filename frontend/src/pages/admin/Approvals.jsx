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

const keyOf = (r) => `${r._model}:${r._id}`;

export default function Approvals() {
  const qc = useQueryClient();
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null); // { model, id }
  const [selected, setSelected] = useState(() => new Set());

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

  const toggle = (r) =>
    setSelected((prev) => {
      const next = new Set(prev);
      const k = keyOf(r);
      next.has(k) ? next.delete(k) : next.add(k);
      return next;
    });
  const pageKeys = rows.map(keyOf);
  const allOnPageSelected = pageKeys.length > 0 && pageKeys.every((k) => selected.has(k));
  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) pageKeys.forEach((k) => next.delete(k));
      else pageKeys.forEach((k) => next.add(k));
      return next;
    });

  const bulk = useMutation({
    mutationFn: async ({ action, reason }) => {
      const picked = allRows.filter((r) => selected.has(keyOf(r)));
      const results = await Promise.allSettled(
        picked.map((r) =>
          action === 'approve' ? approvalsApi.approve(r._model, r._id) : approvalsApi.reject(r._model, r._id, reason)
        )
      );
      const failed = results.filter((x) => x.status === 'rejected').length;
      return { total: picked.length, failed };
    },
    onSuccess: ({ total, failed }) => {
      if (failed) toast.warn(`${total - failed}/${total} processed · ${failed} failed`);
      else toast.success(`${total} processed`);
      setSelected(new Set());
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const runBulk = (action) => {
    if (!selected.size) return;
    let reason;
    if (action === 'reject') {
      reason = window.prompt(`Reject ${selected.size} item(s) — reason?`);
      if (!reason) return;
    }
    bulk.mutate({ action, reason });
  };

  return (
    <>
      <PageHeader
        title="Approvals Queue"
        subtitle="Pending employee submissions awaiting review"
        actions={<span className="mt-pill mt-pill-warning" style={{ fontSize: '0.8rem' }}>{data?.meta?.total ?? 0} pending</span>}
      />

      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <Form.Select style={{ maxWidth: 220 }} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
          <option value="">All types</option>
          {Object.keys(TXN_REGISTRY).map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Form.Select>
        {selected.size > 0 && (
          <div className="d-flex align-items-center gap-2 ms-auto">
            <span className="text-muted small">{selected.size} selected</span>
            <Button size="sm" variant="success" disabled={bulk.isPending} onClick={() => runBulk('approve')}>
              Approve selected
            </Button>
            <Button size="sm" variant="outline-danger" disabled={bulk.isPending} onClick={() => runBulk('reject')}>
              Reject selected
            </Button>
            <Button size="sm" variant="light" onClick={() => setSelected(new Set())}>Clear</Button>
          </div>
        )}
      </div>

      <DataTable
        loading={isLoading}
        error={error}
        rows={rows}
        meta={meta}
        onPage={setPage}
        rowKey="_id"
        emptyMessage="Nothing pending — all caught up."
        columns={[
          {
            key: '_sel',
            header: <Form.Check type="checkbox" checked={allOnPageSelected} onChange={toggleAll} aria-label="Select all" />,
            width: 36,
            render: (r) => (
              <Form.Check
                type="checkbox"
                checked={selected.has(keyOf(r))}
                onChange={() => toggle(r)}
                aria-label="Select row"
              />
            ),
          },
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
