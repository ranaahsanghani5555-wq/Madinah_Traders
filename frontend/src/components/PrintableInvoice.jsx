import { formatMoney, formatDate } from '../utils/format.js';

const TITLES = {
  Sale: 'INVOICE',
  Purchase: 'PURCHASE ORDER',
  Order: 'SALES ORDER',
  Distribution: 'DELIVERY NOTE',
};

/**
 * Off-screen, print-only document. The `.invoice-print` container is hidden on
 * screen and revealed by the @media print rules in styles.css, so calling
 * window.print() from anywhere produces just this page.
 */
export default function PrintableInvoice({ doc, party, business, modelName, numberField }) {
  if (!doc) return null;
  const title = TITLES[modelName] || 'DOCUMENT';
  const biz = business || {};
  const items = doc.items || [];
  const hasPaid = doc.paidAmount !== undefined;

  return (
    <div className="invoice-print" aria-hidden="true">
      <div className="inv-head">
        <div className="inv-brand">
          <img src="/brand-lockup.svg" alt="" className="inv-logo" />
        </div>
        <div className="inv-biz">
          <div className="inv-biz-name">{biz.businessName || 'Madina Munawara Traders'}</div>
          {biz.address && <div>{biz.address}</div>}
          {biz.phone && <div>Tel: {biz.phone}</div>}
          {biz.email && <div>{biz.email}</div>}
        </div>
      </div>

      <div className="inv-title-row">
        <h1 className="inv-title">{title}</h1>
        <div className="inv-meta">
          <div><span>No.</span> <b>{doc[numberField] || String(doc._id).slice(-8)}</b></div>
          <div><span>Date</span> {formatDate(doc.date)}</div>
          <div><span>Status</span> <b className="text-cap">{doc.status}</b></div>
        </div>
      </div>

      <div className="inv-party">
        <div className="inv-party-label">{modelName === 'Purchase' ? 'SUPPLIER' : 'BILL TO'}</div>
        <div className="inv-party-name">{party?.name || '—'}</div>
        {party?.phone && <div>{party.phone}</div>}
        {party?.address && <div>{party.address}</div>}
      </div>

      {items.length > 0 && (
        <table className="inv-table">
          <thead>
            <tr>
              <th className="inv-num">#</th>
              <th>Description</th>
              <th className="inv-r">Qty</th>
              <th className="inv-r">Unit Price</th>
              <th className="inv-r">Disc</th>
              <th className="inv-r">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={i}>
                <td className="inv-num">{i + 1}</td>
                <td>{it.product?.name || it.product || '—'}</td>
                <td className="inv-r">{it.quantity}</td>
                <td className="inv-r">{formatMoney(it.unitPrice)}</td>
                <td className="inv-r">{formatMoney(it.discount || 0)}</td>
                <td className="inv-r">{formatMoney(it.total ?? it.quantity * it.unitPrice - (it.discount || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="inv-totals-wrap">
        <table className="inv-totals">
          <tbody>
            <tr><td>Subtotal</td><td className="inv-r">{formatMoney(doc.subtotal)}</td></tr>
            <tr><td>Discount</td><td className="inv-r">−{formatMoney(doc.discount)}</td></tr>
            <tr><td>Tax</td><td className="inv-r">{formatMoney(doc.tax)}</td></tr>
            <tr className="inv-grand"><td>Grand Total</td><td className="inv-r">{formatMoney(doc.grandTotal)}</td></tr>
            {hasPaid && <tr><td>Paid</td><td className="inv-r">{formatMoney(doc.paidAmount)}</td></tr>}
            {hasPaid && <tr className="inv-due"><td>Balance Due</td><td className="inv-r">{formatMoney(doc.dueAmount)}</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="inv-foot">
        <div className="inv-sign">
          <div className="inv-sign-line" />
          <div>Authorized Signature</div>
        </div>
        <div className="inv-thanks">
          Thank you for your business.<br />
          <span>{biz.businessName || 'Madina Munawara Traders'} · Kabuta · Machinery · Spares</span>
        </div>
      </div>
    </div>
  );
}
