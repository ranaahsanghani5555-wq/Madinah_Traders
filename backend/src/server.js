import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

async function start() {
  // Optional in-memory replica set for local dev (no external Mongo needed).
  if (process.env.USE_MEMORY_DB === 'true' || env.mongoUri === 'memory') {
    const { startMemoryMongo } = await import('./config/devMongo.js');
    await startMemoryMongo();
  }

  try {
    await connectDB();
  } catch (err) {
    logger.error('Failed to connect to MongoDB:');
    logger.error(err);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    logger.info(`API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down...`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
