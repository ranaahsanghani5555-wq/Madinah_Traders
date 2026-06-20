/**
 * Dev-only helper: spins up an in-memory MongoDB replica set so the app
 * (and its transactions) run without an external MongoDB install.
 * Production uses a real MONGO_URI (Atlas / self-hosted replica set).
 *
 * Activated when MONGO_URI is unset or equals "memory", or via `npm run dev:mem`.
 */
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { logger } from '../utils/logger.js';

let replset = null;

export async function startMemoryMongo() {
  replset = await MongoMemoryReplSet.create({
    replSet: { count: 1, name: 'rs0' },
  });
  const uri = replset.getUri('madina_traders');
  process.env.MONGO_URI = uri;
  logger.warn(`[dev] In-memory MongoDB replica set started: ${uri}`);
  return uri;
}

export async function stopMemoryMongo() {
  if (replset) {
    await replset.stop();
    replset = null;
  }
}
