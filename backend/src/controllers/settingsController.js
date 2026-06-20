import { Settings } from '../models/Settings.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { audit } from '../services/auditService.js';

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  return ok(res, settings);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSingleton();
  const before = settings.toObject();
  Object.assign(settings, req.body);
  await settings.save();
  await audit({ userId: req.user._id, action: 'update', model: 'Settings', id: settings._id, before, after: settings.toObject(), req });
  return ok(res, settings);
});
