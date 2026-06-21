import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { useQueries } from '@tanstack/react-query';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import TransactionDetailModal from '../../components/TransactionDetailModal.jsx';
import TransactionFormModal from '../../components/TransactionFormModal.jsx';
import { TXN_REGISTRY } from '../../utils/txnRegistry.js';
import { formatMoney, formatDateTime } from '../../utils/format.js';

const TYPES = ['Sale', 'Order', 'Distribution', 'Purchase', 'Payment', 'Expense'];

const PAGE_SIZE = 15;

export default function MySubmissions() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [edit, setEdit] = useState(null); // { model, doc }

  const results = useQueries({
    queries: TYPES.map((m) => ({
      queryKey: ['mine', m, status],
      queryFn: () => TXN_REGISTRY[m].api.list({ limit: 100, status: status || undefined }),
    })),
  });

  const loading = results.some((r) => r.isLoading);
  const refetchAll = () => results.forEach((r) => r.refetch());

  // Rows come from 6 separate queries merged client-side, so paginate in memory.
  const allRows = TYPES.flatMap((m, idx) =>
    (results[idx].data?.data || []).map((d) => ({ ...d, _model: m }))
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pages = Math.ceil(allRows.length / PAGE_SIZE) || 1;
  const safePage = Math.min(page, pages);
  const rows = allRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const meta = { page: safePage, pages, total: allRows.length };

  return (
    <>
      <PageHeader title="My Submissions" subtitle="Everything you've submitted and its approval status" />
      <Form.Select style={{ maxWidth: 200 }} className="mb-3" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
      </Form.Select>

      <DataTable
        loading={loading}
        rows={rows}
        meta={meta}
        onPage={setPage}
        emptyMessage="You haven't submitted anything yet."
        columns={[
          { key: '_model', header: 'Type', render: (r) => <span className="mt-pill mt-pill-secondary">{r._model}</span> },
          { key: 'number', header: '#', render: (r) => r[TXN_REGISTRY[r._model].numberField] || String(r._id).slice(-6) },
          { key: 'amount', header: 'Amount', render: (r) => formatMoney(r.grandTotal ?? r.amount ?? 0) },
          { key: 'submittedAt', header: 'Submitted', render: (r) => formatDateTime(r.submittedAt || r.createdAt) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
          {
            key: 'reason',
            header: 'Note',
            render: (r) => (r.status === 'rejected' ? <span className="text-danger small">{r.rejectionReason}</span> : '—'),
          },
          {
            key: '_actions',
            header: '',
            className: 'text-end',
            render: (r) => (
              <div className="d-flex gap-1 justify-content-end">
                {TXN_REGISTRY[r._model].lineItems && (
                  <Button size="sm" variant="outline-secondary" onClick={() => setDetail({ model: r._model, id: r._id })}>
                    View
                  </Button>
                )}
                {r.status === 'rejected' && TXN_REGISTRY[r._model].lineItems && (
                  <Button size="sm" variant="outline-success" onClick={() => setEdit({ model: r._model, doc: r })}>
                    Resubmit
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      {detail && (
        <TransactionDetailModal
          show
          modelName={detail.model}
          id={detail.id}
          api={TXN_REGISTRY[detail.model].api}
          numberField={TXN_REGISTRY[detail.model].numberField}
          partyLabel={TXN_REGISTRY[detail.model].partyLabel}
          onClose={() => setDetail(null)}
        />
      )}

      {edit && (
        <TransactionFormModal
          show
          cfg={{ ...TXN_REGISTRY[edit.model], title: edit.model, api: TXN_REGISTRY[edit.model].api }}
          editDoc={edit.doc}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            refetchAll();
          }}
        />
      )}
    </>
  );
}
