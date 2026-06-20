import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, ApiError } from '../utils/apiResponse.js';
import { Order } from '../models/Order.js';
import { createApprovable } from '../services/approvalService.js';

/** Converts an approved, open order into a Sale (stock moves on the Sale). */
export const convertToSale = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || order.isDeleted) throw new ApiError('Order not found', 404, 'NOT_FOUND');
  if (order.status !== 'approved') throw new ApiError('Only approved orders can be converted', 409, 'NOT_APPROVED');
  if (order.fulfillmentStatus === 'fulfilled') throw new ApiError('Order already fulfilled', 409, 'ALREADY_FULFILLED');
  if (order.fulfillmentStatus === 'cancelled') throw new ApiError('Order is cancelled', 409, 'CANCELLED');

  const saleData = {
    customer: order.customer,
    order: order._id,
    date: new Date(),
    items: order.items.map((i) => ({
      product: i.product,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      discount: i.discount || 0,
    })),
    discount: order.discount,
    tax: order.tax,
    paidAmount: Number(req.body?.paidAmount || 0),
    notes: `Converted from order ${order.orderNo}`,
  };

  // Admin-driven conversion → auto-approved Sale (stock OUT + receivable),
  // and the Sale side-effect marks the order fulfilled.
  const { computeTotals } = await import('../utils/totals.js');
  const sale = await createApprovable({
    modelName: 'Sale',
    data: { ...saleData, ...computeTotals(saleData) },
    user: req.user,
    req,
  });

  return ok(res, sale, undefined, 201);
});
