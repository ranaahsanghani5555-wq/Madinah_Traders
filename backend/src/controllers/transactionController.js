import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { computeTotals } from '../utils/totals.js';
import {
  createApprovable,
  approveDoc,
  rejectDoc,
  getRegistry,
} from '../services/approvalService.js';
import { audit } from '../services/auditService.js';
import { notifyAdmins } from '../services/notificationService.js';

const CONFIG = {
  Purchase: { numberField: 'purchaseNo', populate: [{ path: 'supplier', select: 'name' }, { path: 'submittedBy', select: 'name' }], lineItems: true },
  Sale: { numberField: 'invoiceNo', populate: [{ path: 'customer', select: 'name shopName' }, { path: 'submittedBy', select: 'name' }], lineItems: true },
  Distribution: { numberField: 'distributionNo', populate: [{ path: 'customer', select: 'name shopName' }, { path: 'submittedBy', select: 'name' }], lineItems: true },
  Order: { numberField: 'orderNo', populate: [{ path: 'customer', select: 'name shopName' }, { path: 'submittedBy', select: 'name' }], lineItems: true },
  Payment: { numberField: 'paymentNo', populate: [{ path: 'submittedBy', select: 'name' }], lineItems: false },
  Expense: { numberField: 'expenseNo', populate: [{ path: 'submittedBy', select: 'name' }], lineItems: false },
};

/** Builds list/get/create/update/remove handlers for a transactional model. */
export function makeTxnController(modelName) {
  const cfg = CONFIG[modelName];
  const { Model } = getRegistry(modelName);

  const list = asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = { isDeleted: { $ne: true } };

    // Users see only their own submissions; admins see everything.
    if (req.user.role !== 'admin') filter.submittedBy = req.user._id;

    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type; // payments
    if (req.query.search) {
      filter[cfg.numberField] = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    }
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from);
      if (req.query.to) {
        const to = new Date(req.query.to);
        to.setHours(23, 59, 59, 999);
        filter.date.$lte = to;
      }
    }

    let q = Model.find(filter).sort(req.query.sort || '-createdAt').skip((page - 1) * limit).limit(limit);
    for (const p of cfg.populate) q = q.populate(p);
    const [itemsList, total] = await Promise.all([q.exec(), Model.countDocuments(filter)]);
    return ok(res, itemsList, { page, limit, total, pages: Math.ceil(total / limit) });
  });

  const getOne = asyncHandler(async (req, res) => {
    let q = Model.findById(req.params.id);
    for (const p of cfg.populate) q = q.populate(p);
    q = q.populate('items.product', 'name sku unit').populate('reviewedBy', 'name');
    const doc = await q.exec();
    if (!doc || doc.isDeleted) throw new ApiError(`${modelName} not found`, 404, 'NOT_FOUND');
    if (req.user.role !== 'admin' && String(doc.submittedBy?._id || doc.submittedBy) !== String(req.user._id)) {
      throw new ApiError('Forbidden', 403, 'FORBIDDEN');
    }
    return ok(res, doc);
  });

  const create = asyncHandler(async (req, res) => {
    let data = req.body;
    if (cfg.lineItems) {
      const totals = computeTotals(data);
      data = { ...data, ...totals };
    }
    const doc = await createApprovable({ modelName, data, user: req.user, req });
    return created(res, doc);
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc || doc.isDeleted) throw new ApiError(`${modelName} not found`, 404, 'NOT_FOUND');

    const isOwner = String(doc.submittedBy) === String(req.user._id);
    if (req.user.role !== 'admin' && !isOwner) throw new ApiError('Forbidden', 403, 'FORBIDDEN');

    // Approved docs are locked (editing would desync the ledger).
    if (doc.status === 'approved') {
      throw new ApiError('Approved documents cannot be edited', 409, 'LOCKED');
    }

    const before = doc.toObject();
    let data = req.body;
    if (cfg.lineItems) data = { ...data, ...computeTotals(data) };
    Object.assign(doc, data);

    // Resubmitting a rejected doc returns it to the pending queue.
    const wasRejected = before.status === 'rejected';
    if (wasRejected) {
      doc.status = 'pending';
      doc.rejectionReason = undefined;
      doc.reviewedBy = undefined;
      doc.reviewedAt = undefined;
    }
    await doc.save();

    if (wasRejected) {
      await notifyAdmins({
        type: 'approval-request',
        title: `${modelName} resubmitted`,
        message: `${req.user.name} resubmitted a ${modelName}.`,
        ref: { model: modelName, id: doc._id },
      });
    }
    await audit({ userId: req.user._id, action: 'update', model: modelName, id: doc._id, before, after: doc.toObject(), req });
    return ok(res, doc);
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc || doc.isDeleted) throw new ApiError(`${modelName} not found`, 404, 'NOT_FOUND');
    const before = doc.toObject();
    doc.isDeleted = true;
    await doc.save();
    await audit({ userId: req.user._id, action: 'delete', model: modelName, id: doc._id, before, req });
    return ok(res, { id: doc._id, deleted: true });
  });

  return { list, getOne, create, update, remove };
}

/** Shared approve/reject handlers used by the approvals routes. */
export const approve = asyncHandler(async (req, res) => {
  const doc = await approveDoc({ modelName: req.params.model, id: req.params.id, user: req.user, req });
  return ok(res, doc);
});

export const reject = asyncHandler(async (req, res) => {
  const doc = await rejectDoc({ modelName: req.params.model, id: req.params.id, reason: req.body.reason, user: req.user, req });
  return ok(res, doc);
});
