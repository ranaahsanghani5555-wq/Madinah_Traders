import { Customer } from '../models/Customer.js';
import { Supplier } from '../models/Supplier.js';

/** Adjust a customer's receivable balance by delta (positive = owes us more). */
export async function adjustCustomerBalance(customerId, delta, session = null) {
  if (!customerId || !delta) return;
  await Customer.updateOne({ _id: customerId }, { $inc: { currentBalance: delta } }, { session });
}

/** Adjust a supplier's payable balance by delta (positive = we owe more). */
export async function adjustSupplierBalance(supplierId, delta, session = null) {
  if (!supplierId || !delta) return;
  await Supplier.updateOne({ _id: supplierId }, { $inc: { currentBalance: delta } }, { session });
}
