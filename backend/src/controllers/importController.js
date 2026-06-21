import { Product } from '../models/Product.js';
import { Customer } from '../models/Customer.js';
import { Category } from '../models/Category.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, ApiError } from '../utils/apiResponse.js';
import { audit } from '../services/auditService.js';

const num = (v, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};
const str = (v) => (v == null ? '' : String(v).trim());

// Bulk-create products from parsed CSV rows. Existing SKUs are skipped.
export const importProducts = asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (!rows.length) throw new ApiError('No rows to import', 400, 'NO_ROWS');

  const cats = await Category.find().select('name').lean();
  const catMap = new Map(cats.map((c) => [c.name.toLowerCase(), c._id]));
  const result = { created: 0, skipped: 0, errors: [] };
  const UNITS = ['pcs', 'kg', 'carton', 'box', 'litre'];

  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    try {
      const name = str(r.name);
      const sku = str(r.sku);
      if (!name || !sku) {
        result.errors.push({ row: i + 1, message: 'name and sku are required' });
        continue;
      }
      if (await Product.findOne({ sku })) {
        result.skipped += 1;
        continue;
      }
      const unit = UNITS.includes(str(r.unit).toLowerCase()) ? str(r.unit).toLowerCase() : 'pcs';
      await Product.create({
        name,
        sku,
        barcode: str(r.barcode) || undefined,
        brand: str(r.brand) || undefined,
        category: r.category ? catMap.get(str(r.category).toLowerCase()) : undefined,
        unit,
        purchasePrice: num(r.purchasePrice),
        salePrice: num(r.salePrice),
        lowStockThreshold: num(r.lowStockThreshold, 10),
        isActive: true,
      });
      result.created += 1;
    } catch (e) {
      result.errors.push({ row: i + 1, message: e.message });
    }
  }

  await audit({ userId: req.user._id, action: 'create', model: 'Product', id: null, after: { imported: result.created }, req });
  return ok(res, result);
});

// Bulk-create customers. Existing names (case-insensitive) are skipped.
export const importCustomers = asyncHandler(async (req, res) => {
  const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
  if (!rows.length) throw new ApiError('No rows to import', 400, 'NO_ROWS');

  const result = { created: 0, skipped: 0, errors: [] };
  const TYPES = ['retail', 'wholesale', 'distributor'];

  for (let i = 0; i < rows.length; i += 1) {
    const r = rows[i];
    try {
      const name = str(r.name);
      if (!name) {
        result.errors.push({ row: i + 1, message: 'name is required' });
        continue;
      }
      if (await Customer.findOne({ name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') })) {
        result.skipped += 1;
        continue;
      }
      const opening = num(r.openingBalance);
      await Customer.create({
        name,
        shopName: str(r.shopName) || undefined,
        phone: str(r.phone) || undefined,
        email: str(r.email) || undefined,
        city: str(r.city) || undefined,
        type: TYPES.includes(str(r.type).toLowerCase()) ? str(r.type).toLowerCase() : 'retail',
        openingBalance: opening,
        currentBalance: opening,
        creditLimit: num(r.creditLimit),
        status: 'approved',
        isActive: true,
      });
      result.created += 1;
    } catch (e) {
      result.errors.push({ row: i + 1, message: e.message });
    }
  }

  await audit({ userId: req.user._id, action: 'create', model: 'Customer', id: null, after: { imported: result.created }, req });
  return ok(res, result);
});
