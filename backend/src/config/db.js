import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let txnSupported = false;

export async function connectDB() {
  mongoose.set('strictQuery', true);
  // Read live env so a dev in-memory server (which sets process.env.MONGO_URI
  // after env was first captured) is honored.
  const uri = process.env.MONGO_URI || env.mongoUri;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  logger.info(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // Detect replica set (transactions require one).
  try {
    const admin = mongoose.connection.db.admin();
    const status = await admin.command({ hello: 1 });
    txnSupported = Boolean(status.setName);
    if (txnSupported) {
      logger.info(`Replica set "${status.setName}" detected — transactions enabled.`);
    } else {
      logger.warn(
        'Standalone MongoDB detected — transactions DISABLED. Approvals will run without atomic guarantees. Use a replica set / Atlas for production.'
      );
    }
  } catch {
    txnSupported = false;
  }
  return mongoose.connection;
}

export function transactionsSupported() {
  return txnSupported;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
