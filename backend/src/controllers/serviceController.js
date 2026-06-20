import { Service } from '../models/Service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { createApprovable } from '../services/approvalService.js';
import { audit } from '../services/auditService.js';

const populate = [
  { path: 'customer', select: 'name shopName' },
  { path: 'product', select: 'name sku' },
  { path: 'assignedTo', select: 'name' },
  { path: 'submittedBy', select: 'name' },
];

export const listServices = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = { isDeleted: { $ne: true } };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.approval) filter.status = req.query.approval; // not used; status overlaps

  // Users see services they submitted or are assigned to.
  if (req.user.role !== 'admin') {
    filter.$or = [{ submittedBy: req.user._id }, { assignedTo: req.user.employee }];
  }

  let q = Service.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit);
  populate.forEach((p) => (q = q.populate(p)));
  const [items, total] = await Promise.all([q.exec(), Service.countDocuments(filter)]);
  return ok(res, items, { page, limit, total, pages: Math.ceil(total / limit) });
});

export const getService = asyncHandler(async (req, res) => {
  let q = Service.findById(req.params.id);
  populate.forEach((p) => (q = q.populate(p)));
  const doc = await q.exec();
  if (!doc || doc.isDeleted) throw new ApiError('Service not found', 404, 'NOT_FOUND');
  return ok(res, doc);
});

export const createService = asyncHandler(async (req, res) => {
  const doc = await createApprovable({ modelName: 'Service', data: req.body, user: req.user, req });
  return created(res, doc);
});

export const updateService = asyncHandler(async (req, res) => {
  const doc = await Service.findById(req.params.id);
  if (!doc || doc.isDeleted) throw new ApiError('Service not found', 404, 'NOT_FOUND');

  const isAdmin = req.user.role === 'admin';
  const isAssignee = String(doc.assignedTo || '') === String(req.user.employee || '');
  const isOwner = String(doc.submittedBy || '') === String(req.user._id);
  if (!isAdmin && !isAssignee && !isOwner) throw new ApiError('Forbidden', 403, 'FORBIDDEN');

  const before = doc.toObject();
  if (isAdmin) {
    Object.assign(doc, req.body);
  } else {
    // Non-admins may only progress the job status / notes on assigned jobs.
    if (req.body.jobStatus) doc.jobStatus = req.body.jobStatus;
    if (req.body.description) doc.description = req.body.description;
  }
  await doc.save();
  await audit({ userId: req.user._id, action: 'update', model: 'Service', id: doc._id, before, after: doc.toObject(), req });
  return ok(res, doc);
});

export const deleteService = asyncHandler(async (req, res) => {
  const doc = await Service.findById(req.params.id);
  if (!doc || doc.isDeleted) throw new ApiError('Service not found', 404, 'NOT_FOUND');
  doc.isDeleted = true;
  await doc.save();
  await audit({ userId: req.user._id, action: 'delete', model: 'Service', id: doc._id, req });
  return ok(res, { id: doc._id, deleted: true });
});
