import { Product } from '../models/Product.js';
import { StockMovement } from '../models/StockMovement.js';
import { Settings } from '../models/Settings.js';
import { ApiError } from '../utils/apiResponse.js';
import { notifyAdmins } from './notificationService.js';

/**
 * The ONLY place stock is mutated. Records a StockMovement (ledger) and updates
 * the cached Product.currentStock atomically. Honors an active transaction via
 * `session`. Enforces oversell protection on outbound movements when enabled.
 *
 * @returns {Promise<{ movement: object, product: object }>}
 */
export async function applyMovement({
  product,
  type,
  direction,
  quantity,
  refModel,
  refId,
  createdBy,
  note,
  date,
  session = null,
  allowOversell = false,
}) {
  if (!quantity || quantity <= 0) {
    throw new ApiError('Stock movement quantity must be greater than zero', 400, 'INVALID_QUANTITY');
  }

  const productId = typeof product === 'object' ? product._id : product;
  const prod = await Product.findById(productId).session(session);
  if (!prod) throw new ApiError('Product not found for stock movement', 404, 'PRODUCT_NOT_FOUND');

  const delta = direction === 'in' ? quantity : -quantity;
  const prevBalance = prod.currentStock;
  const newBalance = prod.currentStock + delta;

  if (direction === 'out' && newBalance < 0 && !allowOversell) {
    const settings = await Settings.getSingleton();
    if (settings.blockOversell) {
      throw new ApiError(
        `Insufficient stock for "${prod.name}". Available: ${prod.currentStock}, requested: ${quantity}.`,
        409,
        'INSUFFICIENT_STOCK'
      );
    }
  }

  prod.currentStock = newBalance;
  await prod.save({ session });

  const [movement] = await StockMovement.create(
    [
      {
        product: prod._id,
        type,
        direction,
        quantity,
        refModel,
        refId,
        balanceAfter: newBalance,
        createdBy,
        note,
        date: date || new Date(),
      },
    ],
    { session }
  );

  // Low-stock alert when an outbound movement crosses the threshold downward.
  // Best-effort, non-blocking; not tied to the transaction session.
  if (direction === 'out' && prevBalance > prod.lowStockThreshold && newBalance <= prod.lowStockThreshold) {
    notifyAdmins({
      type: 'low-stock',
      title: `Low stock: ${prod.name}`,
      message: `${prod.name} (${prod.sku}) is at ${newBalance} ${prod.unit}, threshold ${prod.lowStockThreshold}.`,
      ref: { model: 'Product', id: prod._id },
    });
  }

  return { movement, product: prod };
}

/** Reverses a previously applied movement direction (used when voiding records). */
export async function reverseMovement(opts) {
  return applyMovement({
    ...opts,
    direction: opts.direction === 'in' ? 'out' : 'in',
    allowOversell: true,
  });
}

/** Recomputes currentStock from the movement ledger (reconciliation / DoD check). */
export async function recomputeStock(productId, session = null) {
  const movements = await StockMovement.find({ product: productId }).session(session);
  const total = movements.reduce(
    (sum, m) => sum + (m.direction === 'in' ? m.quantity : -m.quantity),
    0
  );
  await Product.findByIdAndUpdate(productId, { currentStock: total }, { session });
  return total;
}
