import { asyncHandler } from './asyncHandler.js';
import { ok, created, ApiError } from './apiResponse.js';
import { audit } from '../services/auditService.js';

/**
 * Builds standard list/get/create/update/remove handlers for a Mongoose model.
 *
 * @param {object} cfg
 * @param {import('mongoose').Model} cfg.Model
 * @param {string} cfg.name              human label for audit/messages
 * @param {string[]} [cfg.searchFields]  regex-searched on ?search=
 * @param {string[]} [cfg.filterFields]  exact-match query params allowed as filters
 * @param {string} [cfg.dateField]       field used for ?from=&to= range
 * @param {Array} [cfg.populate]         mongoose populate spec(s)
 * @param {boolean} [cfg.softDelete]     use { isDeleted:true } instead of removing
 * @param {string} [cfg.defaultSort]     default sort (e.g. '-createdAt')
 */
export function crudFactory(cfg) {
  const {
    Model,
    name,
    searchFields = [],
    filterFields = [],
    dateField,
    populate = [],
    softDelete = false,
    defaultSort = '-createdAt',
  } = cfg;

  const baseFilter = () => (softDelete ? { isDeleted: { $ne: true } } : {});

  const buildQuery = (req) => {
    const filter = baseFilter();

    if (req.query.search && searchFields.length) {
      const rx = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: rx }));
    }

    for (const f of filterFields) {
      if (req.query[f] !== undefined && req.query[f] !== '') filter[f] = req.query[f];
    }

    if (dateField && (req.query.from || req.query.to)) {
      filter[dateField] = {};
      if (req.query.from) filter[dateField].$gte = new Date(req.query.from);
      if (req.query.to) {
        const to = new Date(req.query.to);
        to.setHours(23, 59, 59, 999);
        filter[dateField].$lte = to;
      }
    }
    return filter;
  };

  const list = asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const sort = req.query.sort || defaultSort;
    const filter = buildQuery(req);

    let q = Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit);
    for (const p of populate) q = q.populate(p);

    const [items, total] = await Promise.all([q.exec(), Model.countDocuments(filter)]);

    return ok(res, items, { page, limit, total, pages: Math.ceil(total / limit) });
  });

  const getOne = asyncHandler(async (req, res) => {
    let q = Model.findById(req.params.id);
    for (const p of populate) q = q.populate(p);
    const doc = await q.exec();
    if (!doc || (softDelete && doc.isDeleted)) throw new ApiError(`${name} not found`, 404, 'NOT_FOUND');
    return ok(res, doc);
  });

  const create = asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body);
    await audit({ userId: req.user?._id, action: 'create', model: Model.modelName, id: doc._id, after: doc.toObject(), req });
    return created(res, doc);
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc || (softDelete && doc.isDeleted)) throw new ApiError(`${name} not found`, 404, 'NOT_FOUND');
    const before = doc.toObject();
    Object.assign(doc, req.body);
    await doc.save();
    await audit({ userId: req.user?._id, action: 'update', model: Model.modelName, id: doc._id, before, after: doc.toObject(), req });
    return ok(res, doc);
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc || (softDelete && doc.isDeleted)) throw new ApiError(`${name} not found`, 404, 'NOT_FOUND');
    const before = doc.toObject();
    if (softDelete) {
      doc.isDeleted = true;
      await doc.save();
    } else {
      await doc.deleteOne();
    }
    await audit({ userId: req.user?._id, action: 'delete', model: Model.modelName, id: doc._id, before, req });
    return ok(res, { id: doc._id, deleted: true });
  });

  return { list, getOne, create, update, remove, buildQuery };
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
