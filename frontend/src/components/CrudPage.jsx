import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { Search } from 'lucide-react';
import PageHeader from './PageHeader.jsx';
import DataTable from './DataTable.jsx';
import TablePanel from './TablePanel.jsx';
import CrudFormModal from './CrudFormModal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { apiError } from '../api/client.js';

/**
 * Reusable list + create/edit/delete page.
 * Props:
 *  - title, subtitle, queryKey, api {list,create,update,remove}
 *  - columns: DataTable columns
 *  - fields, schema, toFormValues(row), toPayload(values)
 *  - canWrite (show add/edit/delete), searchable, extraParams, filters (node)
 */
export default function CrudPage({
  title,
  subtitle,
  queryKey,
  api,
  columns,
  fields,
  schema,
  toFormValues = (row) => row,
  toPayload = (v) => v,
  defaultValues = {},
  canWrite = false,
  canCreate,
  canEdit,
  createLabel,
  searchable = true,
  searchPlaceholder = 'Search…',
  extraParams = {},
  filters = null,
  rowActions = null,
  headerActions = null,
}) {
  const qc = useQueryClient();
  // List state is seeded from the URL so filtered views are shareable & survive refresh.
  const [sp, setSp] = useSearchParams();
  const [page, setPage] = useState(() => Number(sp.get('page')) || 1);
  const [search, setSearch] = useState(() => sp.get('q') || '');
  const [sort, setSort] = useState(() => sp.get('sort') || '');
  const debounced = useDebounce(search);
  const [modal, setModal] = useState(null); // null | {mode:'create'|'edit', row}
  const [toDelete, setToDelete] = useState(null);

  // Reflect state back into the URL (replace, so it doesn't spam history).
  useEffect(() => {
    const next = {};
    if (debounced) next.q = debounced;
    if (page > 1) next.page = String(page);
    if (sort) next.sort = sort;
    setSp(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, page, sort]);

  // Click a sortable header: field → -field → cleared
  const toggleSort = (field) => {
    setSort((cur) => (cur === field ? `-${field}` : cur === `-${field}` ? '' : field));
    setPage(1);
  };

  const params = { page, limit: 15, search: debounced, ...(sort ? { sort } : {}), ...extraParams };
  const { data, isLoading, error } = useQuery({
    queryKey: [queryKey, params],
    queryFn: () => api.list(params),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: [queryKey] });

  const saveMut = useMutation({
    mutationFn: ({ mode, id, payload }) =>
      mode === 'edit' ? api.update(id, payload) : api.create(payload),
    onSuccess: (_d, vars) => {
      toast.success(vars.mode === 'edit' ? `${title} updated` : `${title} created`);
      setModal(null);
      invalidate();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const delMut = useMutation({
    mutationFn: (id) => api.remove(id),
    onSuccess: () => {
      toast.success(`${title} deleted`);
      setToDelete(null);
      invalidate();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const allowCreate = canCreate ?? canWrite;
  const allowEdit = canEdit ?? canWrite;

  const cols = [...columns];
  if (allowEdit) {
    cols.push({
      key: '_actions',
      header: '',
      className: 'text-end',
      width: 140,
      render: (row) => (
        <div className="d-flex gap-1 justify-content-end">
          {rowActions?.(row)}
          <Button size="sm" variant="outline-secondary" onClick={() => setModal({ mode: 'edit', row })}>
            Edit
          </Button>
          <Button size="sm" variant="outline-danger" onClick={() => setToDelete(row)}>
            Del
          </Button>
        </div>
      ),
    });
  }

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <>
            {headerActions}
            {allowCreate && (
              <Button variant="success" onClick={() => setModal({ mode: 'create' })}>
                {createLabel || `+ Add ${title.replace(/s$/, '')}`}
              </Button>
            )}
          </>
        }
      />

      <TablePanel
        toolbar={
          <>
            {searchable && (
              <InputGroup style={{ maxWidth: 320 }}>
                <InputGroup.Text><Search size={15} /></InputGroup.Text>
                <Form.Control
                  placeholder={searchPlaceholder}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </InputGroup>
            )}
            {filters}
            {!isLoading && data?.meta?.total != null && (
              <span className="mt-range-chip ms-auto">
                {data.meta.total} record{data.meta.total === 1 ? '' : 's'}
              </span>
            )}
          </>
        }
      >
        <DataTable
          columns={cols}
          rows={data?.data || []}
          meta={data?.meta}
          loading={isLoading}
          error={error}
          onPage={setPage}
          sort={sort}
          onSort={toggleSort}
        />
      </TablePanel>

      {modal && (
        <CrudFormModal
          show
          title={modal.mode === 'edit' ? `Edit ${title}` : `Add ${title}`}
          fields={fields}
          schema={schema}
          initialValues={modal.mode === 'edit' ? toFormValues(modal.row) : defaultValues}
          saving={saveMut.isPending}
          onCancel={() => setModal(null)}
          onSubmit={(values) =>
            saveMut.mutate({
              mode: modal.mode,
              id: modal.row?._id,
              payload: toPayload(values),
            })
          }
        />
      )}

      <ConfirmDialog
        show={!!toDelete}
        title={`Delete ${title}?`}
        body={`Are you sure you want to delete "${toDelete?.name || toDelete?._id}"?`}
        confirmText="Delete"
        loading={delMut.isPending}
        onConfirm={() => delMut.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
