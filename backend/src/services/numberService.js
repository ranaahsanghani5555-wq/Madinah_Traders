import { Counter } from '../models/Counter.js';

/**
 * Atomically increments a named counter and returns the next sequence number.
 * Honors an active transaction if a session is provided.
 */
export async function nextSeq(key, session = null) {
  const opts = { new: true, upsert: true };
  if (session) opts.session = session;
  const doc = await Counter.findOneAndUpdate({ key }, { $inc: { seq: 1 } }, opts);
  return doc.seq;
}

/**
 * Generates a human-readable document number, e.g. nextNumber('INV') -> "INV-0001".
 * @param {string} prefix
 * @param {object} [opts]
 * @param {number} [opts.pad=4]
 * @param {import('mongoose').ClientSession} [opts.session]
 */
export async function nextNumber(prefix, { pad = 4, session = null } = {}) {
  const seq = await nextSeq(prefix, session);
  return `${prefix}-${String(seq).padStart(pad, '0')}`;
}
