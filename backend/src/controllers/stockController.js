import { Product } from '../models/Product.js';
import { StockMovement } from '../models/StockMovement.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { applyMovement } from '../services/stockService.js';
import { audit } from '../services/auditService.js';

export const listStock = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { sku: rx }];
  }
  let products = await Product.find(filter).populate('category', 'name').sort('name');
  if (req.query.low === 'true') {
    products = products.filter((p) => p.currentStock <= p.lowStockThreshold);
  }
  return ok(res, products, { total: products.length });
});

export const productMovements = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError('Product not found', 404, 'NOT_FOUND');
  const movements = await StockMovement.find({ product: product._id })
    .sort('-date')
    .populate('createdBy', 'name')
    .limit(200);
  return ok(res, { product, movements });
});

export const adjustStock = asyncHandler(async (req, res) => {
  const { productId, direction, quantity, reason } = req.body;
  const { movement, product } = await applyMovement({
    product: productId,
    type: 'adjustment',
    direction,
    quantity,
    refModel: 'Adjustment',
    createdBy: req.user._id,
    note: reason,
  });
  await audit({
    userId: req.user._id,
    action: 'update',
    model: 'Product',
    id: product._id,
    description: `Stock adjustment ${direction} ${quantity}: ${reason}`,
    req,
  });
  return created(res, { movement, currentStock: product.currentStock });
});
