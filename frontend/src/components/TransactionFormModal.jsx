import { useState, useEffect } from 'react';
import { Modal, Form, Button, Row, Col } from 'react-bootstrap';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import LineItemsEditor from './LineItemsEditor.jsx';
import { customersApi, suppliersApi, productsApi } from '../api/resources.js';
import { apiError } from '../api/client.js';
import { formatMoney } from '../utils/format.js';

/**
 * cfg: { title, api, partyType:'customer'|'supplier', priceField, showPaid, showBilled, showRoute }
 */
export default function TransactionFormModal({ show, cfg, editDoc, onClose, onSaved }) {
  const isEdit = !!editDoc;
  const [party, setParty] = useState('');
  const [items, setItems] = useState([{ product: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [billed, setBilled] = useState(false);
  const [route, setRoute] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!show) return;
    if (editDoc) {
      setParty(editDoc[cfg.partyType]?._id || editDoc[cfg.partyType] || '');
      setItems(
        (editDoc.items || []).map((i) => ({
          product: i.product?._id || i.product,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discount: i.discount || 0,
        }))
      );
      setDiscount(editDoc.discount || 0);
      setTax(editDoc.tax || 0);
      setPaidAmount(editDoc.paidAmount || 0);
      setBilled(editDoc.billed || false);
      setRoute(editDoc.route || '');
      setNotes(editDoc.notes || '');
    } else {
      setParty('');
      setItems([{ product: '', quantity: 1, unitPrice: 0, discount: 0 }]);
      setDiscount(0);
      setTax(0);
      setPaidAmount(0);
      setBilled(false);
      setRoute('');
      setNotes('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const partyApi = cfg.partyType === 'supplier' ? suppliersApi : customersApi;
  const { data: parties } = useQuery({
    queryKey: [cfg.partyType, 'all'],
    queryFn: () => partyApi.list({ limit: 200, isActive: true }),
    enabled: show,
  });
  const { data: products } = useQuery({
    queryKey: ['products', 'all'],
    queryFn: () => productsApi.list({ limit: 500, isActive: true }),
    enabled: show,
  });

  const subtotal = items.reduce(
    (s, r) => s + Math.max(0, Number(r.quantity || 0) * Number(r.unitPrice || 0) - Number(r.discount || 0)),
    0
  );
  const grandTotal = Math.max(0, subtotal - Number(discount || 0) + Number(tax || 0));

  const mut = useMutation({
    mutationFn: () => {
      const cleanItems = items
        .filter((i) => i.product && Number(i.quantity) > 0)
        .map((i) => ({
          product: i.product,
          quantity: Number(i.quantity),
          unitPrice: Number(i.unitPrice),
          discount: Number(i.discount || 0),
        }));
      const payload = {
        [cfg.partyType]: party,
        items: cleanItems,
        discount: Number(discount || 0),
        tax: Number(tax || 0),
        notes,
      };
      if (cfg.showPaid) payload.paidAmount = Number(paidAmount || 0);
      if (cfg.showBilled) payload.billed = billed;
      if (cfg.showRoute) payload.route = route;
      return isEdit ? cfg.api.update(editDoc._id, payload) : cfg.api.create(payload);
    },
    onSuccess: (doc) => {
      toast.success(`${cfg.title} ${doc.status === 'pending' ? 'submitted for approval' : 'saved'}`);
      onSaved();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (!party) return toast.error(`Select a ${cfg.partyType}`);
    if (!items.some((i) => i.product && Number(i.quantity) > 0)) return toast.error('Add at least one line item');
    mut.mutate();
  };

  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">
            {isEdit ? `Edit & Resubmit ${cfg.title}` : `New ${cfg.title}`}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Row className="g-3 mb-2">
            <Col md={cfg.showRoute ? 6 : 12}>
              <Form.Label className="small fw-semibold text-capitalize">{cfg.partyType} *</Form.Label>
              <Form.Select value={party} onChange={(e) => setParty(e.target.value)}>
                <option value="">— select —</option>
                {(parties?.data || []).map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} {p.shopName ? `(${p.shopName})` : ''}
                  </option>
                ))}
              </Form.Select>
            </Col>
            {cfg.showRoute && (
              <Col md={6}>
                <Form.Label className="small fw-semibold">Route</Form.Label>
                <Form.Control value={route} onChange={(e) => setRoute(e.target.value)} />
              </Col>
            )}
          </Row>

          <Form.Label className="small fw-semibold">Items *</Form.Label>
          <LineItemsEditor value={items} onChange={setItems} products={products?.data || []} priceField={cfg.priceField} />

          <Row className="g-3 mt-1">
            <Col xs={6} md={3}>
              <Form.Label className="small">Discount</Form.Label>
              <Form.Control type="number" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </Col>
            <Col xs={6} md={3}>
              <Form.Label className="small">Tax</Form.Label>
              <Form.Control type="number" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} />
            </Col>
            {cfg.showPaid && (
              <Col xs={6} md={3}>
                <Form.Label className="small">Paid Amount</Form.Label>
                <Form.Control type="number" step="0.01" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} />
              </Col>
            )}
            <Col xs={6} md={3} className="d-flex align-items-end">
              <div className="text-end w-100">
                <div className="small text-muted">Grand Total</div>
                <div className="h5 mb-0">{formatMoney(grandTotal)}</div>
              </div>
            </Col>
          </Row>

          {cfg.showBilled && (
            <Form.Check
              className="mt-3"
              type="switch"
              label="Billed (creates a receivable for the customer)"
              checked={billed}
              onChange={(e) => setBilled(e.target.checked)}
            />
          )}

          <Form.Group className="mt-3">
            <Form.Label className="small">Notes</Form.Label>
            <Form.Control as="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Form.Group>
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
