import { Product } from '../models/Product.js';
import { crudFactory } from '../utils/crudFactory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { persistImages } from '../middlewares/upload.js';
import { audit } from '../services/auditService.js';

const base = crudFactory({
  Model: Product,
  name: 'Product',
  searchFields: ['name', 'sku', 'barcode', 'brand'],
  filterFields: ['category', 'supplier', 'unit', 'isActive'],
  populate: [
    { path: 'category', select: 'name' },
    { path: 'supplier', select: 'name' },
  ],
  defaultSort: 'name',
});

export const listProducts = asyncHandler(async (req, res) => {
  // Support ?low=true to filter low-stock items.
  if (req.query.low === 'true') {
    const items = await Product.find({
      isActive: true,
      $expr: { $lte: ['$currentStock', '$lowStockThreshold'] },
    })
      .populate('category', 'name')
      .sort('currentStock');
    return ok(res, items, { total: items.length });
  }
  return base.list(req, res);
});

export const getProduct = base.getOne;

export const createProduct = asyncHandler(async (req, res) => {
  const images = await persistImages(req.files || [], 'products');
  const doc = await Product.create({ ...req.body, images });
  await audit({ userId: req.user?._id, action: 'create', model: 'Product', id: doc._id, after: doc.toObject(), req });
  return created(res, doc);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const doc = await Product.findById(req.params.id);
  if (!doc) throw new ApiError('Product not found', 404, 'NOT_FOUND');
  const before = doc.toObject();

  const newImages = await persistImages(req.files || [], 'products');
  // keepImages: JSON array of existing URLs to retain (sent from edit form)
  let kept = doc.images;
  if (req.body.keepImages !== undefined) {
    try {
      kept = JSON.parse(req.body.keepImages);
    } catch {
      kept = [];
    }
    delete req.body.keepImages;
  }

  Object.assign(doc, req.body);
  doc.images = [...kept, ...newImages];
  await doc.save();
  await audit({ userId: req.user?._id, action: 'update', model: 'Product', id: doc._id, before, after: doc.toObject(), req });
  return ok(res, doc);
});

export const deleteProduct = base.remove;
