import { AuditLog } from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';

export const listAuditLogs = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 30));
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.model) filter['entity.model'] = req.query.model;
  if (req.query.user) filter.user = req.query.user;
  if (req.query.from || req.query.to) {
    filter.createdAt = {};
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
    if (req.query.to) {
      const to = new Date(req.query.to);
      to.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = to;
    }
  }
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(limit).populate('user', 'name email role'),
    AuditLog.countDocuments(filter),
  ]);
  return ok(res, items, { page, limit, total, pages: Math.ceil(total / limit) });
});
