import { Contact } from '../models/Contact.js';
import { crudFactory } from '../utils/crudFactory.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, created, ApiError } from '../utils/apiResponse.js';
import { audit } from '../services/auditService.js';

const base = crudFactory({
  Model: Contact,
  name: 'Contact',
  searchFields: ['name', 'phone', 'email', 'subject'],
  filterFields: ['status', 'type'],
  defaultSort: '-createdAt',
});

export const listContacts = base.list;

export const createContact = asyncHandler(async (req, res) => {
  const doc = await Contact.create(req.body);
  await audit({ userId: req.user?._id, action: 'create', model: 'Contact', id: doc._id, req });
  return created(res, doc);
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const doc = await Contact.findById(req.params.id);
  if (!doc) throw new ApiError('Contact not found', 404, 'NOT_FOUND');
  doc.status = req.body.status;
  doc.handledBy = req.user._id;
  await doc.save();
  await audit({ userId: req.user._id, action: 'update', model: 'Contact', id: doc._id, description: `status=${doc.status}`, req });
  return ok(res, doc);
});
