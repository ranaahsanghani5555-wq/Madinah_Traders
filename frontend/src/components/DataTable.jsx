import { Table, Pagination } from 'react-bootstrap';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { TableSkeleton, EmptyState, ErrorState } from './States.jsx';

const isSortable = (c, onSort) =>
  !!onSort && c.sortable !== false && c.key && !c.key.startsWith('_') && !c.key.includes('.');

/**
 * columns: [{ key, header, render?(row), className?, width?, sortable?, sortKey? }]
 * meta: { page, pages, total }
 * sort: current sort string ('name' | '-name'); onSort(field): toggle handler
 */
export default function DataTable({
  columns,
  rows = [],
  loading,
  error,
  meta,
  onPage,
  emptyMessage,
  rowKey = '_id',
  sort,
  onSort,
}) {
  if (loading) return <TableSkeleton columns={columns} />;
  if (error) return <ErrorState error={error} />;
  if (!rows.length) return <EmptyState message={emptyMessage || 'No records found'} hint="Try adjusting your search or filters." />;

  return (
    <>
      <div className="table-responsive">
        <Table hover className="mb-0 align-middle">
          <thead>
            <tr>
              {columns.map((c) => {
                const sortable = isSortable(c, onSort);
                const field = c.sortKey || c.key;
                const dir = sort === field ? 'asc' : sort === `-${field}` ? 'desc' : null;
                return (
                  <th key={c.key} className={c.className} style={c.width ? { width: c.width } : undefined}>
                    {sortable ? (
                      <button
                        type="button"
                        className={`mt-th-sort ${dir ? 'active' : ''}`}
                        onClick={() => onSort(field)}
                      >
                        {c.header}
                        {dir === 'asc' ? <ChevronUp size={13} /> : dir === 'desc' ? <ChevronDown size={13} /> : <ChevronsUpDown size={13} className="mt-th-idle" />}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((c) => (
                  <td key={c.key} className={c.className}>
                    {c.render ? c.render(row) : valueOf(row, c.key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>

      {meta && meta.pages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-2">
          <small className="text-muted">
            {meta.total} record{meta.total === 1 ? '' : 's'} · page {meta.page} of {meta.pages}
          </small>
          <Pagination size="sm" className="mb-0">
            <Pagination.Prev disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} />
            {pageWindow(meta.page, meta.pages).map((p) => (
              <Pagination.Item key={p} active={p === meta.page} onClick={() => onPage(p)}>
                {p}
              </Pagination.Item>
            ))}
            <Pagination.Next disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)} />
          </Pagination>
        </div>
      )}
    </>
  );
}

function valueOf(row, key) {
  const v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), row);
  return v == null || v === '' ? '—' : String(v);
}

function pageWindow(page, pages) {
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, start + 4);
  const out = [];
  for (let i = Math.max(1, end - 4); i <= end; i += 1) out.push(i);
  return out;
}
