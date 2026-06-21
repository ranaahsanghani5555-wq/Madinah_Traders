import { useState, useMemo } from 'react';
import { Button, Form, InputGroup, Offcanvas, Modal, Row, Col } from 'react-bootstrap';
import { Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import TablePanel from '../../components/TablePanel.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { LoadingState, EmptyState } from '../../components/States.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { stockApi } from '../../api/resources.js';
import { stockAdjustSchema } from '../../utils/schemas.js';
import { apiError } from '../../api/client.js';
import { formatDateTime } from '../../utils/format.js';
import { useAuth } from '../../context/AuthContext.jsx';

function MovementsDrawer({ product, onClose }) {
  const { data, isLoading } = useQuery({
    queryKey: ['movements', product?._id],
    queryFn: () => stockApi.movements(product._id),
    enabled: !!product,
  });
  return (
    <Offcanvas show={!!product} onHide={onClose} placement="end" style={{ width: 480 }}>
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{product?.name} — Movements</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>
        {isLoading ? (
          <LoadingState />
        ) : (
          <div className="d-flex flex-column gap-2">
            <div className="text-muted small">Current stock: <strong>{data?.product?.currentStock}</strong></div>
            {(data?.movements || []).map((m) => (
              <div key={m._id} className="mt-recent-row">
                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex align-items-center gap-2">
                    <StatusBadge value={m.type} />
                    <span className={`fw-semibold ${m.direction === 'in' ? 'mt-text-emerald' : 'mt-text-red'}`}>
                      {m.direction === 'in' ? '+' : '−'}
                      {m.quantity}
                    </span>
                  </div>
                  {m.note && <div className="small text-muted mt-1">{m.note}</div>}
                </div>
                <div className="text-end small">
                  <div>bal: {m.balanceAfter}</div>
                  <div className="text-muted">{formatDateTime(m.date)}</div>
                </div>
              </div>
            ))}
            {!data?.movements?.length && <EmptyState message="No movements yet" hint="Stock changes will appear here." />}
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
}

function AdjustModal({ product, onClose }) {
  const qc = useQueryClient();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(stockAdjustSchema), defaultValues: { direction: 'in', quantity: 1, reason: '' } });
  const mut = useMutation({
    mutationFn: (v) => stockApi.adjust({ ...v, productId: product._id }),
    onSuccess: () => {
      toast.success('Stock adjusted');
      qc.invalidateQueries({ queryKey: ['stock'] });
      qc.invalidateQueries({ queryKey: ['movements'] });
      onClose();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  return (
    <Modal show={!!product} onHide={onClose} centered>
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Adjust Stock — {product?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Direction</Form.Label>
              <Form.Select {...register('direction')}>
                <option value="in">Stock In (+)</option>
                <option value="out">Stock Out (−)</option>
              </Form.Select>
            </Col>
            <Col xs={6}>
              <Form.Label className="small fw-semibold">Quantity</Form.Label>
              <Form.Control type="number" step="1" {...register('quantity')} isInvalid={!!errors.quantity} />
              <Form.Control.Feedback type="invalid">{errors.quantity?.message}</Form.Control.Feedback>
            </Col>
            <Col xs={12}>
              <Form.Label className="small fw-semibold">Reason</Form.Label>
              <Form.Control {...register('reason')} isInvalid={!!errors.reason} placeholder="e.g. Damaged, Stock count" />
              <Form.Control.Feedback type="invalid">{errors.reason?.message}</Form.Control.Feedback>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={onClose} disabled={mut.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="success" disabled={mut.isPending}>
            {mut.isPending ? 'Saving…' : 'Apply'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function Stock() {
  const { isAdmin } = useAuth();
  const [search, setSearch] = useState('');
  const [low, setLow] = useState(false);
  const debounced = useDebounce(search);
  const [drawer, setDrawer] = useState(null);
  const [adjust, setAdjust] = useState(null);
  const [sort, setSort] = useState('');

  const params = { search: debounced, low: low ? 'true' : undefined };
  const { data, isLoading, error } = useQuery({
    queryKey: ['stock', params],
    queryFn: () => stockApi.list(params),
  });

  const toggleSort = (field) =>
    setSort((cur) => (cur === field ? `-${field}` : cur === `-${field}` ? '' : field));

  // Stock is returned unpaginated, so sort client-side for an instant response.
  const rows = useMemo(() => {
    const list = data?.data || [];
    if (!sort) return list;
    const dir = sort.startsWith('-') ? -1 : 1;
    const field = sort.replace(/^-/, '');
    return [...list].sort((a, b) => {
      const av = a[field];
      const bv = b[field];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });
  }, [data, sort]);

  return (
    <>
      <PageHeader title="Stock / Inventory" subtitle="Live stock levels (ledger-backed)" />
      <TablePanel
        toolbar={
          <>
            <InputGroup style={{ maxWidth: 320 }}>
              <InputGroup.Text><Search size={15} /></InputGroup.Text>
              <Form.Control placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </InputGroup>
            <Form.Check type="switch" label="Low stock only" checked={low} onChange={(e) => setLow(e.target.checked)} />
            {!isLoading && rows.length > 0 && (
              <span className="mt-range-chip ms-auto">
                {rows.length} item{rows.length === 1 ? '' : 's'}
              </span>
            )}
          </>
        }
      >
        <DataTable
          loading={isLoading}
          error={error}
          rows={rows}
          meta={data?.meta}
          onPage={() => {}}
          sort={sort}
          onSort={toggleSort}
          columns={[
          { key: 'name', header: 'Product', render: (r) => <strong>{r.name}</strong> },
          { key: 'sku', header: 'SKU' },
          { key: 'category', header: 'Category', sortable: false, render: (r) => r.category?.name || '—' },
          { key: 'unit', header: 'Unit' },
          {
            key: 'currentStock',
            header: 'In Stock',
            render: (r) => (
              <span className={r.currentStock <= r.lowStockThreshold ? 'text-danger fw-bold' : 'fw-semibold'}>
                {r.currentStock}
              </span>
            ),
          },
          { key: 'lowStockThreshold', header: 'Threshold' },
          {
            key: 'status',
            header: 'Status',
            sortable: false,
            render: (r) => {
              const state =
                r.currentStock === 0
                  ? 'Out of stock'
                  : r.currentStock <= r.lowStockThreshold
                    ? 'Low'
                    : 'In stock';
              return <StatusBadge value={state} />;
            },
          },
          {
            key: '_actions',
            header: '',
            className: 'text-end',
            width: 170,
            render: (r) => (
              <div className="d-flex gap-1 justify-content-end">
                <Button size="sm" variant="outline-secondary" onClick={() => setDrawer(r)}>
                  History
                </Button>
                {isAdmin && (
                  <Button size="sm" variant="outline-success" onClick={() => setAdjust(r)}>
                    Adjust
                  </Button>
                )}
              </div>
            ),
          },
          ]}
        />
      </TablePanel>

      <MovementsDrawer product={drawer} onClose={() => setDrawer(null)} />
      {adjust && <AdjustModal product={adjust} onClose={() => setAdjust(null)} />}
    </>
  );
}
