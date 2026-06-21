import { useState } from 'react';
import { Modal, Button, Form, Table } from 'react-bootstrap';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { returnsApi } from '../api/resources.js';
import { apiError } from '../api/client.js';
import { formatMoney } from '../utils/format.js';

/**
 * Create a return against an approved Sale or Purchase. Admin picks how many of
 * each line to return; the server restocks and reduces the party balance.
 */
export default function ReturnModal({ show, sourceModel, doc, onClose, onDone }) {
  const qc = useQueryClient();
  const [qty, setQty] = useState({}); // productId -> quantity
  const [reason, setReason] = useState('');
  const [restock, setRestock] = useState(true);

  const items = doc?.items || [];
  const setQ = (pid, max, v) => {
    const n = Math.max(0, Math.min(Number(v) || 0, max));
    setQty((prev) => ({ ...prev, [pid]: n }));
  };
  const lines = items
    .map((it) => ({ ...it, pid: it.product?._id || it.product, q: qty[it.product?._id || it.product] || 0 }))
    .filter((l) => l.q > 0);
  const total = lines.reduce((s, l) => s + l.q * l.unitPrice, 0);

  const mut = useMutation({
    mutationFn: () =>
      returnsApi.create({
        sourceModel,
        source: doc._id,
        restock,
        reason,
        items: lines.map((l) => ({ product: l.pid, quantity: l.q })),
      }),
    onSuccess: (ret) => {
      toast.success(`Return ${ret.returnNo} recorded`);
      qc.invalidateQueries();
      onDone?.();
    },
    onError: (e) => toast.error(apiError(e)),
  });

  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="h5">Return — {sourceModel} {doc?.invoiceNo || doc?.purchaseNo}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="text-muted small">
          Choose how many of each item to return. Stock is {restock ? 'restored' : 'left unchanged'} and the{' '}
          {sourceModel === 'Sale' ? 'customer receivable' : 'supplier payable'} is reduced by the returned value.
        </p>
        <Table size="sm" className="align-middle mt-detail-table">
          <thead>
            <tr>
              <th>Product</th>
              <th className="text-end">Sold Qty</th>
              <th className="text-end">Unit</th>
              <th style={{ width: 120 }} className="text-end">Return Qty</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => {
              const pid = it.product?._id || it.product;
              return (
                <tr key={pid}>
                  <td>{it.product?.name || '—'}</td>
                  <td className="text-end">{it.quantity}</td>
                  <td className="text-end">{formatMoney(it.unitPrice)}</td>
                  <td>
                    <Form.Control
                      type="number"
                      size="sm"
                      min="0"
                      max={it.quantity}
                      value={qty[pid] ?? ''}
                      onChange={(e) => setQ(pid, it.quantity, e.target.value)}
                      className="text-end"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        <Form.Group className="mb-2">
          <Form.Label className="form-label">Reason</Form.Label>
          <Form.Control value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Damaged on delivery" />
        </Form.Group>
        <Form.Check
          type="switch"
          label="Restock returned items"
          checked={restock}
          onChange={(e) => setRestock(e.target.checked)}
        />
        <div className="d-flex justify-content-end mt-3 fw-bold">
          Refund value: {formatMoney(total)}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onClose} disabled={mut.isPending}>Cancel</Button>
        <Button variant="danger" disabled={!lines.length || mut.isPending} onClick={() => mut.mutate()}>
          {mut.isPending ? 'Processing…' : 'Process Return'}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
