import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { logger } from '../utils/logger.js';

/** Notify every admin (e.g. a new approval request). */
export async function notifyAdmins({ type, title, message, ref }) {
  try {
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (!admins.length) return;
    await Notification.insertMany(
      admins.map((a) => ({ recipient: a._id, role: 'admin', type, title, message, ref }))
    );
  } catch (err) {
    logger.error(`[notify] admins failed: ${err.message}`);
  }
}

/** Notify a single user (e.g. approval result). */
export async function notifyUser({ recipient, type, title, message, ref }) {
  if (!recipient) return;
  try {
    await Notification.create({ recipient, type, title, message, ref });
  } catch (err) {
    logger.error(`[notify] user failed: ${err.message}`);
  }
}
