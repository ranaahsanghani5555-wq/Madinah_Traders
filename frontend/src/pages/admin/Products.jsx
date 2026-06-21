import { useState, useEffect } from 'react';
import { Button, Form, Row, Col, Modal, InputGroup, Image } from 'react-bootstrap';
import { Search, Package, X, AlertTriangle, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader.jsx';
import DataTable from '../../components/DataTable.jsx';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import CsvImportModal from '../../components/CsvImportModal.jsx';
import { BoolBadge } from '../../components/StatusBadge.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { productsApi, productsUpload, categoriesApi, suppliersApi, importApi } from '../../api/resources.js';
import { productSchema } from '../../utils/schemas.js';
import { apiError } from '../../api/client.js';
import { formatMoney } from '../../utils/format.js';

function ProductModal({ show, product, categories, suppliers, onClose, onSaved }) {
  const isEdit = !!product;
  const [files, setFiles] = useState([]);
  const [keep, setKeep] = useState([]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(productSchema) });

  useEffect(() => {
    if (!show) return;
    setFiles([]);
    setKeep(product?.images || []);
    reset({
      name: product?.name || '',
      sku: product?.sku || '',
      barcode: product?.barcode || '',
      category: product?.category?._id || '',
      supplier: product?.supplier?._id || '',
      brand: product?.brand || '',
      unit: product?.unit || 'pcs',
      purchasePrice: product?.purchasePrice ?? 0,
      salePrice: product?.salePrice ?? 0,
      taxRate: product?.taxRate ?? 0,
      lowStockThreshold: product?.lowStockThreshold ?? 10,
      description: product?.description || '',
      isActive: product?.isActive ?? true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const mut = useMutation({
    mutationFn: (values) => {
      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => fd.append(k, v ?? ''));
      if (isEdit) fd.append('keepImages', JSON.stringify(keep));
      files.forEach((f) => fd.append('images', f));
      return isEdit ? productsUpload.update(product._id, fd) : productsUpload.create(fd);
    },
    onSuccess: () => {
      toast.success(isEdit ? 'Product updated' : 'Product created');
      onSaved();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Form onSubmit={handleSubmit((v) => mut.mutate(v))} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{isEdit ? 'Edit Product' : 'Add Product'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Label className="form-label">Name *</Form.Label>
              <Form.Control {...register('name')} isInvalid={!!errors.name} />
              <Form.Control.Feedback type="invalid">{errors.name?.message}</Form.Control.Feedback>
            </Col>
            <Col md={6}>
              <Form.Label className="form-label">SKU *</Form.Label>
              <Form.Control {...register('sku')} isInvalid={!!errors.sku} />
              <Form.Control.Feedback type="invalid">{errors.sku?.message}</Form.Control.Feedback>
            </Col>
            <Col md={6}>
              <Form.Label className="form-label">Category</Form.Label>
              <Form.Select {...register('category')}>
                <option value="">— none —</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label className="form-label">Supplier</Form.Label>
              <Form.Select {...register('supplier')}>
                <option value="">— none —</option>
                {suppliers.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Label className="form-label">Unit</Form.Label>
              <Form.Select {...register('unit')}>
                {['pcs', 'kg', 'carton', 'box', 'litre'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Label className="form-label">Brand</Form.Label>
              <Form.Control {...register('brand')} />
            </Col>
            <Col md={4}>
              <Form.Label className="form-label">Barcode</Form.Label>
              <Form.Control {...register('barcode')} />
            </Col>
            <Col md={3}>
              <Form.Label className="form-label">Purchase Price</Form.Label>
              <Form.Control type="number" step="0.01" {...register('purchasePrice')} isInvalid={!!errors.purchasePrice} />
            </Col>
            <Col md={3}>
              <Form.Label className="form-label">Sale Price</Form.Label>
              <Form.Control type="number" step="0.01" {...register('salePrice')} isInvalid={!!errors.salePrice} />
            </Col>
            <Col md={3}>
              <Form.Label className="form-label">Tax %</Form.Label>
              <Form.Control type="number" step="0.01" {...register('taxRate')} />
            </Col>
            <Col md={3}>
              <Form.Label className="form-label">Low Stock At</Form.Label>
              <Form.Control type="number" {...register('lowStockThreshold')} />
            </Col>
            <Col md={12}>
              <Form.Label className="form-label">Description</Form.Label>
              <Form.Control as="textarea" rows={2} {...register('description')} />
            </Col>
            <Col md={12}>
              <Form.Label className="form-label">Images</Form.Label>
              <Form.Control
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              <div className="d-flex gap-2 flex-wrap mt-2">
                {keep.map((url) => (
                  <div key={url} className="position-relative">
                    <Image src={url} thumbnail width={64} height={64} style={{ objectFit: 'cover' }} />
                    <Button
                      size="sm"
                      variant="danger"
                      className="position-absolute top-0 end-0 py-0 px-1 d-inline-flex align-items-center"
                      onClick={() => setKeep(keep.filter((k) => k !== url))}
                      aria-label="Remove image"
                    >
                      <X size={12} />
                    </Button>
                  </div>
                ))}
                {files.map((f) => (
                  <span className="mt-pill mt-pill-info align-self-center" key={f.name}>
                    {f.name}
                  </span>
                ))}
              </div>
            </Col>
            <Col md={12}>
              <Form.Check type="switch" label="Active" {...register('isActive')} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="light" onClick={onClose} disabled={mut.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="success" disabled={mut.isPending}>
            {mut.isPending ? 'Saving…' : 'Save'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function Products() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [importing, setImporting] = useState(false);

  const params = { page, limit: 15, search: debounced };
  const { data, isLoading, error } = useQuery({
    queryKey: ['products', params],
    queryFn: () => productsApi.list(params),
  });
  const { data: cats } = useQuery({ queryKey: ['categories', 'all'], queryFn: () => categoriesApi.list({ limit: 200 }) });
  const { data: sups } = useQuery({ queryKey: ['suppliers', 'all'], queryFn: () => suppliersApi.list({ limit: 200 }) });

  const delMut = useMutation({
    mutationFn: (id) => productsApi.remove(id),
    onSuccess: () => {
      toast.success('Product deleted');
      setToDelete(null);
      qc.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const onSaved = () => {
    setModal(null);
    qc.invalidateQueries({ queryKey: ['products'] });
  };

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Catalog & inventory items"
        actions={
          <>
            <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-1" onClick={() => setImporting(true)}>
              <Upload size={15} /> Import
            </Button>
            <Button variant="success" onClick={() => setModal({})}>
              + Add Product
            </Button>
          </>
        }
      />
      <InputGroup style={{ maxWidth: 320 }} className="mb-3">
        <InputGroup.Text><Search size={15} /></InputGroup.Text>
        <Form.Control
          placeholder="Search products…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </InputGroup>

      <DataTable
        loading={isLoading}
        error={error}
        rows={data?.data || []}
        meta={data?.meta}
        onPage={setPage}
        columns={[
          {
            key: 'image',
            header: '',
            width: 50,
            render: (r) =>
              r.images?.[0] ? (
                <Image src={r.images[0]} width={36} height={36} rounded style={{ objectFit: 'cover' }} />
              ) : (
                <span className="text-muted d-inline-flex"><Package size={18} strokeWidth={1.5} /></span>
              ),
          },
          { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
          { key: 'sku', header: 'SKU' },
          { key: 'category', header: 'Category', render: (r) => r.category?.name || '—' },
          { key: 'salePrice', header: 'Sale', render: (r) => formatMoney(r.salePrice) },
          {
            key: 'currentStock',
            header: 'Stock',
            render: (r) => (
              <span className={`d-inline-flex align-items-center gap-1 ${r.currentStock <= r.lowStockThreshold ? 'mt-text-red fw-bold' : ''}`}>
                {r.currentStock}
                {r.currentStock <= r.lowStockThreshold && <AlertTriangle size={13} />}
              </span>
            ),
          },
          { key: 'isActive', header: 'Status', render: (r) => <BoolBadge value={r.isActive} /> },
          {
            key: '_actions',
            header: '',
            className: 'text-end',
            width: 120,
            render: (r) => (
              <div className="d-flex gap-1 justify-content-end">
                <Button size="sm" variant="outline-secondary" onClick={() => setModal(r)}>
                  Edit
                </Button>
                <Button size="sm" variant="outline-danger" onClick={() => setToDelete(r)}>
                  Del
                </Button>
              </div>
            ),
          },
        ]}
      />

      {modal && (
        <ProductModal
          show
          product={modal._id ? modal : null}
          categories={cats?.data || []}
          suppliers={sups?.data || []}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
      <ConfirmDialog
        show={!!toDelete}
        title="Delete Product?"
        body={`Delete "${toDelete?.name}"? This is a hard delete for catalog items.`}
        confirmText="Delete"
        loading={delMut.isPending}
        onConfirm={() => delMut.mutate(toDelete._id)}
        onCancel={() => setToDelete(null)}
      />
      {importing && (
        <CsvImportModal
          show
          title="Import Products"
          fields={['name', 'sku', 'category', 'unit', 'purchasePrice', 'salePrice', 'lowStockThreshold', 'brand', 'barcode']}
          sample={'name,sku,category,unit,purchasePrice,salePrice,lowStockThreshold\nHydraulic Hose,HH-01,Spares,pcs,800,1200,5'}
          importFn={importApi.products}
          queryKey="products"
          onClose={() => setImporting(false)}
        />
      )}
    </>
  );
}
