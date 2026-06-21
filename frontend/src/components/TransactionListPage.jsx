import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import DataTable from './DataTable.jsx';
import TablePanel from './TablePanel.jsx';
import StatusBadge from './StatusBadge.jsx';
import TransactionFormModal from './TransactionFormModal.jsx';
import TransactionDetailModal from './TransactionDetailModal.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { formatDate, formatMoney } from '../utils/format.js';

/**
 * cfg: { title, subtitle, modelName, api, numberField, partyLabel, partyKey,
 *        columns(optional extra), formCfg, canCreate }
 */
export default function TransactionListPage({ cfg }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('');
  const debounced = useDebounce(search);
  const [showForm, setShowForm] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const toggleSort = (field) => {
    setSort((cur) => (cur === field ? `-${field}` : cur === `-${field}` ? '' : field));
    setPage(1);
  };

  const params = { page, limit: 15, search: debounced, status: status || undefined, ...(sort ? { sort } : {}) };
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [cfg.modelName, 'list', params],
    queryFn: () => cfg.api.list(params),
  });

  const baseColumns = [
    { key: cfg.numberField, header: '#', render: (r) => <strong>{r[cfg.numberField] || '—'}</strong> },
    {
      key: 'party',
      header: cfg.partyLabel,
      sortable: false,
      render: (r) => r[cfg.partyKey]?.name || '—',
    },
    { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
    { key: 'grandTotal', header: 'Total', render: (r) => formatMoney(r.grandTotal) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge value={r.status} /> },
    ...(cfg.columns || []),
    {
      key: '_view',
      header: '',
      className: 'text-end',
      width: 90,
      render: (r) => (
        <Button size="sm" variant="outline-secondary" onClick={() => setDetailId(r._id)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={cfg.title}
        subtitle={cfg.subtitle}
        actions={
          cfg.canCreate && (
            <Button variant="success" onClick={() => setShowForm(true)}>
              + New {cfg.title.replace(/s$/, '')}
            </Button>
          )
        }
      />

      <TablePanel
        toolbar={
          <>
            <InputGroup style={{ maxWidth: 280 }}>
              <InputGroup.Text><Search size={15} /></InputGroup.Text>
              <Form.Control placeholder={`Search ${cfg.numberField}…`} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            </InputGroup>
            <Form.Select style={{ maxWidth: 180 }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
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
          columns={baseColumns}
          rows={data?.data || []}
          meta={data?.meta}
          loading={isLoading}
          error={error}
          onPage={setPage}
          sort={sort}
          onSort={toggleSort}
          emptyMessage={`No ${cfg.title.toLowerCase()} yet.`}
        />
      </TablePanel>

      {showForm && (
        <TransactionFormModal
          show
          cfg={{ ...cfg.formCfg, title: cfg.title.replace(/s$/, ''), api: cfg.api }}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); refetch(); }}
        />
      )}

      {detailId && (
        <TransactionDetailModal
          show
          modelName={cfg.modelName}
          id={detailId}
          api={cfg.api}
          numberField={cfg.numberField}
          partyLabel={cfg.partyLabel}
          onClose={() => { setDetailId(null); refetch(); }}
        />
      )}
    </>
  );
}
