import { useState } from 'react';
import { Button, Form, InputGroup } from 'react-bootstrap';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from './PageHeader.jsx';
import DataTable from './DataTable.jsx';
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
}) {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const [modal, setModal] = useState(null); // null | {mode:'create'|'edit', row}
  const [toDelete, setToDelete] = useState(null);

  const params = { page, limit: 15, search: debounced, ...extraParams };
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
          allowCreate && (
            <Button variant="success" onClick={() => setModal({ mode: 'create' })}>
              {createLabel || `+ Add ${title.replace(/s$/, '')}`}
            </Button>
          )
        }
      />

      <div className="d-flex flex-wrap gap-2 mb-3">
        {searchable && (
          <InputGroup style={{ maxWidth: 320 }}>
            <InputGroup.Text>🔍</InputGroup.Text>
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
      </div>

      <DataTable
        columns={cols}
        rows={data?.data || []}
        meta={data?.meta}
        loading={isLoading}
        error={error}
        onPage={setPage}
      />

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
