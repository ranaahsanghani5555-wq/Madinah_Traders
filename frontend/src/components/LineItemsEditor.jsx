import { Table, Form, Button } from 'react-bootstrap';
import { Trash2, Plus } from 'lucide-react';
import { formatMoney } from '../utils/format.js';

/**
 * Controlled multi-line item editor.
 * value: [{ product, quantity, unitPrice, discount }]
 * products: catalog list for the dropdown (auto-fills unitPrice from salePrice / purchasePrice)
 */
export default function LineItemsEditor({ value = [], onChange, products = [], priceField = 'salePrice' }) {
  const rows = value.length ? value : [{ product: '', quantity: 1, unitPrice: 0, discount: 0 }];

  const update = (idx, patch) => {
    const next = rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  };
  const addRow = () => onChange([...rows, { product: '', quantity: 1, unitPrice: 0, discount: 0 }]);
  const removeRow = (idx) => onChange(rows.filter((_, i) => i !== idx));

  const onProduct = (idx, productId) => {
    const p = products.find((x) => x._id === productId);
    update(idx, { product: productId, unitPrice: p ? p[priceField] ?? 0 : 0 });
  };

  const lineTotal = (r) => Math.max(0, Number(r.quantity || 0) * Number(r.unitPrice || 0) - Number(r.discount || 0));
  const subtotal = rows.reduce((s, r) => s + lineTotal(r), 0);

  return (
    <div>
      <Table size="sm" bordered className="mb-2 align-middle">
        <thead>
          <tr>
            <th style={{ width: '38%' }}>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Disc</th>
            <th className="text-end">Total</th>
            <th style={{ width: 40 }}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr key={idx}>
              <td>
                <Form.Select size="sm" value={r.product} onChange={(e) => onProduct(idx, e.target.value)}>
                  <option value="">— select —</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.currentStock} {p.unit})
                    </option>
                  ))}
                </Form.Select>
              </td>
              <td>
                <Form.Control
                  size="sm"
                  type="number"
                  min="0"
                  style={{ width: 80 }}
                  value={r.quantity}
                  onChange={(e) => update(idx, { quantity: e.target.value })}
                />
              </td>
              <td>
                <Form.Control
                  size="sm"
                  type="number"
                  min="0"
                  step="0.01"
                  style={{ width: 110 }}
                  value={r.unitPrice}
                  onChange={(e) => update(idx, { unitPrice: e.target.value })}
                />
              </td>
              <td>
                <Form.Control
                  size="sm"
                  type="number"
                  min="0"
                  step="0.01"
                  style={{ width: 90 }}
                  value={r.discount}
                  onChange={(e) => update(idx, { discount: e.target.value })}
                />
              </td>
              <td className="text-end">{formatMoney(lineTotal(r))}</td>
              <td className="text-center">
                <Button size="sm" variant="outline-danger" className="d-inline-flex align-items-center" onClick={() => removeRow(idx)} disabled={rows.length === 1} aria-label="Remove line">
                  <Trash2 size={14} />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="d-flex justify-content-between">
        <Button size="sm" variant="outline-success" className="d-inline-flex align-items-center gap-1" onClick={addRow}>
          <Plus size={14} /> Add line
        </Button>
        <div className="fw-semibold">Subtotal: {formatMoney(subtotal)}</div>
      </div>
    </div>
  );
}
