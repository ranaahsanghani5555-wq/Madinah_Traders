import { asyncHandler } from '../utils/asyncHandler.js';
import { created } from '../utils/apiResponse.js';
import { createApprovable } from '../services/approvalService.js';

/**
 * Create a customer. Admins → approved (active master data); employees →
 * pending (awaits approval) per the permission matrix.
 */
export const createCustomer = asyncHandler(async (req, res) => {
  const doc = await createApprovable({ modelName: 'Customer', data: req.body, user: req.user, req });
  return created(res, doc);
});
