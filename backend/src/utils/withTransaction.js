import mongoose from 'mongoose';
import { transactionsSupported } from '../config/db.js';

/**
 * Runs `fn(session)` inside a MongoDB transaction when the deployment supports
 * one (replica set / Atlas). On standalone Mongo it runs without a session
 * (best-effort) so dev still works — production must use a replica set.
 */
export async function withTransaction(fn) {
  if (!transactionsSupported()) {
    return fn(null);
  }
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}
