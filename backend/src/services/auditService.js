import { AuditLog } from '../models/AuditLog.js';
import { logger } from '../utils/logger.js';

/**
 * Records an audit entry. Best-effort: never throw into the request flow.
 * @param {object} p
 * @param {string} [p.userId]
 * @param {string} p.action  create|update|delete|approve|reject|login|logout
 * @param {string} [p.model]
 * @param {string} [p.id]
 * @param {string} [p.description]
 * @param {object} [p.before]
 * @param {object} [p.after]
 * @param {object} [p.req] Express request (for ip/userAgent)
 */
export async function audit({ userId, action, model, id, description, before, after, req }) {
  try {
    await AuditLog.create({
      user: userId,
      action,
      entity: { model, id },
      description,
      before,
      after,
      ip: req?.ip,
      userAgent: req?.headers?.['user-agent'],
    });
  } catch (err) {
    logger.error(`[audit] failed: ${err.message}`);
  }
}
