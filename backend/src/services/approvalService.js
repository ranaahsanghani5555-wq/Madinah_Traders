import { Purchase } from '../models/Purchase.js';
import { Sale } from '../models/Sale.js';
import { Distribution } from '../models/Distribution.js';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Expense } from '../models/Expense.js';
import { Customer } from '../models/Customer.js';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { applyMovement } from './stockService.js';
import { adjustCustomerBalance, adjustSupplierBalance } from './ledgerService.js';
import { nextNumber } from './numberService.js';
import { notifyAdmins, notifyUser } from './notificationService.js';
import { audit } from './auditService.js';
import { withTransaction } from '../utils/withTransaction.js';
import { ApiError } from '../utils/apiResponse.js';

/** Approvable entity registry: Model + human-readable number config. */
const REGISTRY = {
  Purchase: { Model: Purchase, numberField: 'purchaseNo', prefixKey: 'purchasePrefix', defaultPrefix: 'PO' },
  Sale: { Model: Sale, numberField: 'invoiceNo', prefixKey: 'invoicePrefix', defaultPrefix: 'INV' },
  Order: { Model: Order, numberField: 'orderNo', prefixKey: 'orderPrefix', defaultPrefix: 'ORD' },
  Distribution: { Model: Distribution, numberField: 'distributionNo', defaultPrefix: 'DIST' },
  Payment: { Model: Payment, numberField: 'paymentNo', defaultPrefix: 'PAY' },
  Expense: { Model: Expense, numberField: 'expenseNo', defaultPrefix: 'EXP' },
  Customer: { Model: Customer }, // approvable master record, no number
  Service: { Model: Service, numberField: 'serviceNo', defaultPrefix: 'SRV' },
};

export function getRegistry(modelName) {
  const cfg = REGISTRY[modelName];
  if (!cfg) throw new ApiError(`Unknown approvable type: ${modelName}`, 400, 'BAD_TYPE');
  return cfg;
}

/** Allow Phase-6 modules (e.g. Service) to register themselves. */
export function registerApprovable(modelName, cfg) {
  REGISTRY[modelName] = cfg;
}

async function generateNumber(modelName, session) {
  const cfg = getRegistry(modelName);
  if (!cfg.numberField) return null;
  let prefix = cfg.defaultPrefix;
  if (cfg.prefixKey) {
    const settings = await Settings.getSingleton();
    prefix = settings[cfg.prefixKey] || cfg.defaultPrefix;
  }
  return { field: cfg.numberField, value: await nextNumber(prefix, { session }) };
}

// ── Side-effect map (runs ONLY on approval, inside a transaction) ──────────

async function applySideEffects(modelName, doc, userId, session) {
  switch (modelName) {
    case 'Purchase':
      await stockForItems(doc, 'purchase', 'in', userId, 'Purchase', session);
      await adjustSupplierBalance(doc.supplier, doc.grandTotal, session); // full liability
      if (doc.paidAmount > 0) {
        await createSettlementPayment(
          { type: 'paid', partyModel: 'Supplier', partyId: doc.supplier, amount: doc.paidAmount, againstModel: 'Purchase', againstId: doc._id },
          userId,
          session
        );
        await adjustSupplierBalance(doc.supplier, -doc.paidAmount, session);
      }
      break;

    case 'Sale':
      await stockForItems(doc, 'sale', 'out', userId, 'Sale', session);
      await adjustCustomerBalance(doc.customer, doc.grandTotal, session); // full receivable
      doc.paymentStatus = paymentStatusFor(doc.paidAmount, doc.grandTotal);
      await doc.save({ session });
      if (doc.paidAmount > 0) {
        await createSettlementPayment(
          { type: 'received', partyModel: 'Customer', partyId: doc.customer, amount: doc.paidAmount, againstModel: 'Sale', againstId: doc._id },
          userId,
          session
        );
        await adjustCustomerBalance(doc.customer, -doc.paidAmount, session);
      }
      // If converted from an order, mark it fulfilled.
      if (doc.order) {
        await Order.updateOne(
          { _id: doc.order },
          { fulfillmentStatus: 'fulfilled', saleRef: doc._id },
          { session }
        );
      }
      break;

    case 'Distribution':
      await stockForItems(doc, 'distribution', 'out', userId, 'Distribution', session);
      if (doc.billed) await adjustCustomerBalance(doc.customer, doc.grandTotal, session);
      break;

    case 'Order':
      // No stock movement until converted to a Sale.
      if (doc.fulfillmentStatus !== 'fulfilled' && doc.fulfillmentStatus !== 'cancelled') {
        doc.fulfillmentStatus = 'open';
        await doc.save({ session });
      }
      break;

    case 'Payment':
      await applyPaymentEffect(doc, session);
      break;

    case 'Expense':
      // Posting = being approved; P&L queries approved expenses. No balance object.
      break;

    case 'Customer':
      // Approving a user-submitted customer simply makes it active master data.
      break;

    case 'Service':
      // No financial/stock side effects; approval activates the service job.
      break;

    default:
      throw new ApiError(`No side-effect handler for ${modelName}`, 500, 'NO_HANDLER');
  }
}

async function stockForItems(doc, type, direction, userId, refModel, session) {
  for (const item of doc.items) {
    await applyMovement({
      product: item.product,
      type,
      direction,
      quantity: item.quantity,
      refModel,
      refId: doc._id,
      createdBy: userId,
      note: `${refModel} ${doc[getRegistry(refModel).numberField] || ''}`.trim(),
      date: doc.date,
      session,
    });
  }
}

async function createSettlementPayment({ type, partyModel, partyId, amount, againstModel, againstId }, userId, session) {
  const num = await nextNumber('PAY', { session });
  const now = new Date();
  await Payment.create(
    [
      {
        paymentNo: num,
        type,
        party: { model: partyModel, id: partyId },
        amount,
        method: 'cash',
        against: { model: againstModel, id: againstId },
        date: now,
        notes: `Auto-recorded with ${againstModel}`,
        status: 'approved',
        submittedBy: userId,
        submittedAt: now,
        reviewedBy: userId,
        reviewedAt: now,
      },
    ],
    { session }
  );
}

async function applyPaymentEffect(doc, session) {
  if (doc.type === 'received') {
    await adjustCustomerBalance(doc.party?.id, -doc.amount, session);
    if (doc.against?.model === 'Sale' && doc.against.id) {
      const sale = await Sale.findById(doc.against.id).session(session);
      if (sale) {
        sale.paidAmount += doc.amount;
        sale.dueAmount = Math.max(0, sale.grandTotal - sale.paidAmount);
        sale.paymentStatus = paymentStatusFor(sale.paidAmount, sale.grandTotal);
        await sale.save({ session });
      }
    }
  } else if (doc.type === 'paid') {
    await adjustSupplierBalance(doc.party?.id, -doc.amount, session);
    if (doc.against?.model === 'Purchase' && doc.against.id) {
      const purchase = await Purchase.findById(doc.against.id).session(session);
      if (purchase) {
        purchase.paidAmount += doc.amount;
        purchase.dueAmount = Math.max(0, purchase.grandTotal - purchase.paidAmount);
        await purchase.save({ session });
      }
    }
  }
}

function paymentStatusFor(paid, total) {
  if (paid >= total && total > 0) return 'paid';
  if (paid > 0) return 'partial';
  return 'unpaid';
}

// ── Public flows ───────────────────────────────────────────────────────────

/**
 * Creates a transactional document. Admins (with autoApproveAdmin) get an
 * approved doc with side effects committed in one transaction; everyone else
 * gets a pending doc with NO side effects (the approval queue handles those).
 */
export async function createApprovable({ modelName, data, user, req }) {
  const cfg = getRegistry(modelName);
  const settings = await Settings.getSingleton();
  const autoApprove = user.role === 'admin' && settings.autoApproveAdmin;
  const now = new Date();

  if (autoApprove) {
    const doc = await withTransaction(async (session) => {
      const num = await generateNumber(modelName, session);
      const payload = {
        ...data,
        ...(num ? { [num.field]: num.value } : {}),
        status: 'approved',
        submittedBy: user._id,
        submittedAt: now,
        reviewedBy: user._id,
        reviewedAt: now,
      };
      const [created] = await cfg.Model.create([payload], { session });
      await applySideEffects(modelName, created, user._id, session);
      return created;
    });
    await audit({ userId: user._id, action: 'create', model: modelName, id: doc._id, after: doc.toObject(), description: `${modelName} created & auto-approved`, req });
    return doc;
  }

  // User submission → pending, no side effects.
  const num = await generateNumber(modelName, null);
  const doc = await cfg.Model.create({
    ...data,
    ...(num ? { [num.field]: num.value } : {}),
    status: 'pending',
    submittedBy: user._id,
    submittedAt: now,
  });
  await notifyAdmins({
    type: 'approval-request',
    title: `New ${modelName} pending approval`,
    message: `${user.name} submitted a ${modelName} (${doc[cfg.numberField] || doc._id}).`,
    ref: { model: modelName, id: doc._id },
  });
  await audit({ userId: user._id, action: 'create', model: modelName, id: doc._id, after: doc.toObject(), description: `${modelName} submitted (pending)`, req });
  return doc;
}

/** Approves a pending document: runs side effects in a transaction, notifies. */
export async function approveDoc({ modelName, id, user, req }) {
  const cfg = getRegistry(modelName);
  const existing = await cfg.Model.findById(id);
  if (!existing || existing.isDeleted) throw new ApiError(`${modelName} not found`, 404, 'NOT_FOUND');
  if (existing.status === 'approved') throw new ApiError(`${modelName} is already approved`, 409, 'ALREADY_APPROVED');

  const doc = await withTransaction(async (session) => {
    const fresh = await cfg.Model.findById(id).session(session);
    fresh.status = 'approved';
    fresh.reviewedBy = user._id;
    fresh.reviewedAt = new Date();
    fresh.rejectionReason = undefined;
    await fresh.save({ session });
    await applySideEffects(modelName, fresh, user._id, session);
    return fresh;
  });

  await notifyUser({
    recipient: doc.submittedBy,
    type: 'approval-result',
    title: `${modelName} approved`,
    message: `Your ${modelName} (${doc[cfg.numberField] || doc._id}) was approved.`,
    ref: { model: modelName, id: doc._id },
  });
  await audit({ userId: user._id, action: 'approve', model: modelName, id: doc._id, after: doc.toObject(), req });
  return doc;
}

/** Rejects a pending document: NO side effects, records reason, notifies. */
export async function rejectDoc({ modelName, id, reason, user, req }) {
  const cfg = getRegistry(modelName);
  const doc = await cfg.Model.findById(id);
  if (!doc || doc.isDeleted) throw new ApiError(`${modelName} not found`, 404, 'NOT_FOUND');
  if (doc.status === 'approved') throw new ApiError('Cannot reject an already-approved document', 409, 'ALREADY_APPROVED');

  doc.status = 'rejected';
  doc.reviewedBy = user._id;
  doc.reviewedAt = new Date();
  doc.rejectionReason = reason;
  await doc.save();

  await notifyUser({
    recipient: doc.submittedBy,
    type: 'approval-result',
    title: `${modelName} rejected`,
    message: `Your ${modelName} was rejected: ${reason}`,
    ref: { model: modelName, id: doc._id },
  });
  await audit({ userId: user._id, action: 'reject', model: modelName, id: doc._id, description: reason, after: doc.toObject(), req });
  return doc;
}

/** Returns all pending docs across approvable types (optionally one type). */
export async function listPending(type) {
  const types = type ? [type] : Object.keys(REGISTRY);
  const out = [];
  for (const modelName of types) {
    const cfg = REGISTRY[modelName];
    if (!cfg) continue;
    const docs = await cfg.Model.find({ status: 'pending', isDeleted: { $ne: true } })
      .sort('-submittedAt')
      .populate('submittedBy', 'name')
      .lean();
    docs.forEach((d) => out.push({ ...d, _model: modelName }));
  }
  out.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  return out;
}
