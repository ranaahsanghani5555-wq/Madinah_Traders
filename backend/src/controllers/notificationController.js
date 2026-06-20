import { Notification } from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, ApiError } from '../utils/apiResponse.js';

function scopeFilter(req) {
  // A user sees notifications addressed to them or broadcast to their role.
  return { $or: [{ recipient: req.user._id }, { role: req.user.role, recipient: { $exists: false } }] };
}

export const listNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
  const filter = scopeFilter(req);
  if (req.query.unread === 'true') filter.isRead = false;
  const [items, unread] = await Promise.all([
    Notification.find(filter).sort('-createdAt').limit(limit),
    Notification.countDocuments({ ...scopeFilter(req), isRead: false }),
  ]);
  return ok(res, items, { unread });
});

export const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findById(req.params.id);
  if (!n) throw new ApiError('Notification not found', 404, 'NOT_FOUND');
  n.isRead = true;
  await n.save();
  return ok(res, n);
});

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ ...scopeFilter(req), isRead: false }, { isRead: true });
  return ok(res, { ok: true });
});
