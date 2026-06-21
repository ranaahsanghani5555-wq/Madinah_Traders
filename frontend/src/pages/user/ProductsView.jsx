import { useState } from 'react';
import { Form, InputGroup, Card, Row, Col, Image } from 'react-bootstrap';
import { Search, Package } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import PageHeader from '../../components/PageHeader.jsx';
import { LoadingState, EmptyState, ErrorState } from '../../components/States.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { productsApi } from '../../api/resources.js';
import { formatMoney } from '../../utils/format.js';

export default function ProductsView() {
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const { data, isLoading, error } = useQuery({
    queryKey: ['products', 'view', debounced],
    queryFn: () => productsApi.list({ search: debounced, limit: 60, isActive: true }),
  });

  return (
    <>
      <PageHeader title="Products" subtitle="Catalog & available stock" />
      <InputGroup style={{ maxWidth: 320 }} className="mb-3">
        <InputGroup.Text><Search size={15} /></InputGroup.Text>
        <Form.Control placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </InputGroup>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} />
      ) : !data?.data?.length ? (
        <EmptyState message="No products found." />
      ) : (
        <Row className="g-3">
          {data.data.map((p) => (
            <Col xs={6} md={4} lg={3} key={p._id}>
              <Card className="h-100">
                {p.images?.[0] ? (
                  <Image src={p.images[0]} style={{ height: 120, objectFit: 'cover' }} />
                ) : (
                  <div className="d-flex align-items-center justify-content-center text-muted" style={{ height: 120, background: 'var(--mt-surface-2)' }}>
                    <Package size={32} strokeWidth={1.5} />
                  </div>
                )}
                <Card.Body className="p-2">
                  <div className="fw-semibold small text-truncate" title={p.name}>
                    {p.name}
                  </div>
                  <div className="text-muted small">{p.sku}</div>
                  <div className="fw-bold mt-text-emerald">{formatMoney(p.salePrice)}</div>
                  <span className={`mt-pill ${p.currentStock === 0 ? 'mt-pill-danger' : p.currentStock <= p.lowStockThreshold ? 'mt-pill-warning' : 'mt-pill-success'}`}>
                    {p.currentStock} {p.unit}
                  </span>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
