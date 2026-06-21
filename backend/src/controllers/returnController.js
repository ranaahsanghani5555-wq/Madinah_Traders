import { Return } from '../models/Return.js';
import { Sale } from '../models/Sale.js';
import { Purchase } from '../models/Purchase.js';
import { applyMovement } from '../services/stockService.js';
import { adjustCustomerBalance, adjustSupplierBalance } from '../services/ledgerService.js';
import { withTransaction } from '../utils/withTransaction.js';
import { nextNumber } from '../services/numberService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, ApiError } from '../utils/apiResponse.js';
import { audit } from '../services/auditService.js';

const SOURCE = { Sale, Purchase };

export const listReturns = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
  const filter = { isDeleted: { $ne: true } };
  if (req.query.sourceModel) filter.sourceModel = req.query.sourceModel;
  const [items, total] = await Promise.all([
    Return.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('items.product', 'name sku')
      .populate('party.id', 'name')
      .lean(),
    Return.countDocuments(filter),
  ]);
  return ok(res, items, { page, limit, total, pages: Math.ceil(total / limit) });
});

// Create a return against an approved Sale or Purchase. Admin-only, transactional:
// restock the items and reduce the party's balance by the returned value.
export const createReturn = asyncHandler(async (req, res) => {
  const { sourceModel, source, items, restock = true, reason } = req.body || {};
  if (!SOURCE[sourceModel]) throw new ApiError('sourceModel must be Sale or Purchase', 400, 'BAD_SOURCE');
  if (!Array.isArray(items) || items.length === 0) throw new ApiError('At least one returned item is required', 400, 'NO_ITEMS');

  const doc = await SOURCE[sourceModel].findById(source);
  if (!doc || doc.isDeleted) throw new ApiError(`${sourceModel} not found`, 404, 'NOT_FOUND');
  if (doc.status !== 'approved') throw new ApiError('Only approved documents can be returned', 400, 'NOT_APPROVED');

  // Validate each returned item against the original line and cap the quantity.
  const lineByProduct = new Map(doc.items.map((it) => [String(it.product), it]));
  const resolved = items
    .map((r) => {
      const orig = lineByProduct.get(String(r.product));
      if (!orig) return null;
      const qty = Math.min(Number(r.quantity) || 0, orig.quantity);
      if (qty <= 0) return null;
      return { product: orig.product, quantity: qty, unitPrice: orig.unitPrice, total: qty * orig.unitPrice };
    })
    .filter(Boolean);
  if (!resolved.length) throw new ApiError('No valid returnable items', 400, 'NO_VALID_ITEMS');

  const totalValue = resolved.reduce((s, r) => s + r.total, 0);
  const isSale = sourceModel === 'Sale';

  const created = await withTransaction(async (session) => {
    if (restock) {
      for (const it of resolved) {
        await applyMovement({
          product: it.product,
          type: isSale ? 'return-in' : 'return-out',
          direction: isSale ? 'in' : 'out', // sale return restocks; purchase return removes
          quantity: it.quantity,
          refModel: 'Return',
          refId: doc._id,
          createdBy: req.user._id,
          note: `${sourceModel} return`,
          session,
          allowOversell: true,
        });
      }
    }

    if (isSale) await adjustCustomerBalance(doc.customer, -totalValue, session);
    else await adjustSupplierBalance(doc.supplier, -totalValue, session);

    const returnNo = await nextNumber('RET', { session });
    const [ret] = await Return.create(
      [
        {
          returnNo,
          sourceModel,
          source: doc._id,
          party: isSale
            ? { model: 'Customer', id: doc.customer }
            : { model: 'Supplier', id: doc.supplier },
          items: resolved,
          totalValue,
          restock,
          reason,
          createdBy: req.user._id,
        },
      ],
      { session }
    );
    return ret;
  });

  await audit({ userId: req.user._id, action: 'create', model: 'Return', id: created._id, after: created.toObject(), req });
  return ok(res, created, undefined, 201);
});
