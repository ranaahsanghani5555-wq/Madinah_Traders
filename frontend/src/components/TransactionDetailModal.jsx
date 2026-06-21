import { useState } from 'react';
import { Modal, Button, Table, Row, Col, Form, Alert } from 'react-bootstrap';
import { Printer } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import StatusBadge from './StatusBadge.jsx';
import { LoadingState } from './States.jsx';
import PrintableInvoice from './PrintableInvoice.jsx';
import ReturnModal from './ReturnModal.jsx';
import { approvalsApi, settingsApi } from '../api/resources.js';
import { apiError } from '../api/client.js';
import { formatMoney, formatDate } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';

const PRINTABLE = new Set(['Sale', 'Purchase', 'Order', 'Distribution']);

export default function TransactionDetailModal({ show, modelName, id, api, numberField, partyLabel, onClose }) {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [returning, setReturning] = useState(false);

  const RETURNABLE = modelName === 'Sale' || modelName === 'Purchase';

  const { data: doc, isLoading } = useQuery({
    queryKey: [modelName, id],
    queryFn: () => api.get(id),
    enabled: show && !!id,
  });

  const { data: business } = useQuery({
    queryKey: ['settings', 'public'],
    queryFn: () => settingsApi.getPublic(),
    enabled: show,
    staleTime: 5 * 60_000,
  });

  const refreshAll = () => {
    qc.invalidateQueries();
  };

  const approveMut = useMutation({
    mutationFn: () => approvalsApi.approve(modelName, id),
    onSuccess: () => {
      toast.success(`${modelName} approved`);
      refreshAll();
      onClose();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  const rejectMut = useMutation({
    mutationFn: () => approvalsApi.reject(modelName, id, reason),
    onSuccess: () => {
      toast.success(`${modelName} rejected`);
      refreshAll();
      onClose();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  const party = doc?.customer || doc?.supplier;

  return (
    <>
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="h5">
          {modelName} {doc?.[numberField] ? `· ${doc[numberField]}` : ''}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {isLoading || !doc ? (
          <LoadingState />
        ) : (
          <>
            <Row className="mb-3">
              <Col md={6}>
                <div className="small text-muted">{partyLabel}</div>
                <div className="fw-semibold">{party?.name || '—'}</div>
              </Col>
              <Col md={3}>
                <div className="small text-muted">Date</div>
                <div>{formatDate(doc.date)}</div>
              </Col>
              <Col md={3}>
                <div className="small text-muted">Status</div>
                <StatusBadge value={doc.status} />
              </Col>
            </Row>

            {(doc.route || doc.billed !== undefined) && (
              <Row className="mb-3">
                {doc.route && (
                  <Col md={6}>
                    <div className="small text-muted">Route</div>
                    <div className="fw-semibold">{doc.route}</div>
                  </Col>
                )}
                {doc.billed !== undefined && (
                  <Col md={6}>
                    <div className="small text-muted">Billed</div>
                    <span className={`mt-pill ${doc.billed ? 'mt-pill-success' : 'mt-pill-secondary'}`}>
                      {doc.billed ? 'Billed' : 'Free / unbilled'}
                    </span>
                  </Col>
                )}
              </Row>
            )}

            {doc.rejectionReason && (
              <Alert variant="danger" className="py-2">
                <strong>Rejected:</strong> {doc.rejectionReason}
              </Alert>
            )}

            {doc.items && (
              <Table size="sm" className="align-middle mt-detail-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Unit</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.items.map((it, i) => (
                    <tr key={i}>
                      <td>{it.product?.name || '—'}</td>
                      <td>{it.quantity}</td>
                      <td>{formatMoney(it.unitPrice)}</td>
                      <td className="text-end">{formatMoney(it.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}

            <Row className="justify-content-end">
              <Col md={5}>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Subtotal</span>
                  <span>{formatMoney(doc.subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Discount</span>
                  <span>−{formatMoney(doc.discount)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Tax</span>
                  <span>{formatMoney(doc.tax)}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold border-top pt-1">
                  <span>Grand Total</span>
                  <span>{formatMoney(doc.grandTotal)}</span>
                </div>
                {doc.paidAmount !== undefined && (
                  <>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Paid</span>
                      <span>{formatMoney(doc.paidAmount)}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-muted">Due</span>
                      <span className="text-danger">{formatMoney(doc.dueAmount)}</span>
                    </div>
                  </>
                )}
              </Col>
            </Row>

            {rejecting && (
              <Form.Group className="mt-3">
                <Form.Label className="small fw-semibold text-danger">Rejection reason</Form.Label>
                <Form.Control value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this rejected?" />
              </Form.Group>
            )}
          </>
        )}
      </Modal.Body>
      <Modal.Footer>
        {doc && PRINTABLE.has(modelName) && (
          <Button variant="outline-secondary" className="me-auto d-inline-flex align-items-center gap-1" onClick={() => window.print()}>
            <Printer size={15} /> Print
          </Button>
        )}
        {isAdmin && RETURNABLE && doc?.status === 'approved' && (
          <Button variant="outline-danger" onClick={() => setReturning(true)}>
            Return
          </Button>
        )}
        {isAdmin && doc?.status === 'pending' && (
          <>
            {!rejecting ? (
              <Button variant="outline-danger" onClick={() => setRejecting(true)}>
                Reject
              </Button>
            ) : (
              <Button variant="danger" disabled={!reason || rejectMut.isPending} onClick={() => rejectMut.mutate()}>
                {rejectMut.isPending ? 'Rejecting…' : 'Confirm Reject'}
              </Button>
            )}
            <Button variant="success" disabled={approveMut.isPending} onClick={() => approveMut.mutate()}>
              {approveMut.isPending ? 'Approving…' : 'Approve'}
            </Button>
          </>
        )}
        <Button variant="light" onClick={onClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
    {doc && PRINTABLE.has(modelName) && (
      <PrintableInvoice doc={doc} party={party} business={business} modelName={modelName} numberField={numberField} />
    )}
    {returning && (
      <ReturnModal
        show
        sourceModel={modelName}
        doc={doc}
        onClose={() => setReturning(false)}
        onDone={() => { setReturning(false); refreshAll(); onClose(); }}
      />
    )}
    </>
  );
}
