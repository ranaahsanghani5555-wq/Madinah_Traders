import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { listPending } from '../services/approvalService.js';

export const queue = asyncHandler(async (req, res) => {
  const docs = await listPending(req.query.type);
  return ok(res, docs, { total: docs.length });
});
