/**
 * Computes server-side line + document totals (never trust client totals).
 * Each item.total = quantity*unitPrice - itemDiscount.
 * grandTotal = subtotal - docDiscount + tax.  dueAmount = grandTotal - paidAmount.
 */
export function computeTotals({ items = [], discount = 0, tax = 0, paidAmount = 0 }) {
  const lines = items.map((it) => {
    const lineDiscount = Number(it.discount || 0);
    const total = Math.max(0, Number(it.quantity) * Number(it.unitPrice) - lineDiscount);
    return { ...it, discount: lineDiscount, total };
  });
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const grandTotal = Math.max(0, subtotal - Number(discount) + Number(tax));
  const dueAmount = Math.max(0, grandTotal - Number(paidAmount));
  return { items: lines, subtotal, discount: Number(discount), tax: Number(tax), grandTotal, paidAmount: Number(paidAmount), dueAmount };
}
