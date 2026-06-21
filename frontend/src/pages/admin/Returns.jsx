import { useState } from 'react';
import { Form, InputGroup } from 'react-bootstrap';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import TablePanel from '../../components/TablePanel.jsx';
import { returnsApi } from '../../api/resources.js';
import { formatMoney, formatDate } from '../../utils/format.js';

export default function Returns() {
  const [page, setPage] = useState(1);
  const [sourceModel, setSourceModel] = useState('');

  const params = { page, limit: 15, ...(sourceModel ? { sourceModel } : {}) };
  const { data, isLoading, error } = useQuery({
    queryKey: ['returns', params],
    queryFn: () => returnsApi.list(params),
  });

  return (
    <>
      <PageHeader title="Returns" subtitle="Sales & purchase returns (stock + balance reversed)" />
      <TablePanel
        toolbar={
          <>
            <InputGroup style={{ maxWidth: 200 }}>
              <Form.Select value={sourceModel} onChange={(e) => { setSourceModel(e.target.value); setPage(1); }}>
                <option value="">All returns</option>
                <option value="Sale">Sales returns</option>
                <option value="Purchase">Purchase returns</option>
              </Form.Select>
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
          emptyMessage="No returns yet."
          columns={[
            { key: 'returnNo', header: '#', render: (r) => <strong>{r.returnNo}</strong> },
            { key: 'sourceModel', header: 'Type', render: (r) => <span className="mt-pill mt-pill-secondary">{r.sourceModel}</span> },
            { key: 'party', header: 'Party', render: (r) => r.party?.id?.name || '—' },
            { key: 'items', header: 'Items', render: (r) => r.items?.length || 0 },
            { key: 'totalValue', header: 'Value', render: (r) => formatMoney(r.totalValue) },
            { key: 'restock', header: 'Restocked', render: (r) => (r.restock ? 'Yes' : 'No') },
            { key: 'reason', header: 'Reason', render: (r) => <span className="text-muted small">{r.reason || '—'}</span> },
            { key: 'date', header: 'Date', render: (r) => formatDate(r.date) },
          ]}
        />
      </TablePanel>
    </>
  );
}
