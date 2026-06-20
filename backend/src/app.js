import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { ok } from './utils/apiResponse.js';
import { notFound, errorHandler } from './middlewares/error.js';
import { logger } from './utils/logger.js';
import { transactionsSupported } from './config/db.js';
import { apiRouter } from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: [env.clientUrl],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Global API rate limit (auth routes have a stricter limiter of their own).
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 1000,
      standardHeaders: true,
      legacyHeaders: false,
      message: { success: false, error: { message: 'Too many requests', code: 'RATE_LIMITED' } },
    })
  );
  app.use(
    morgan('dev', {
      stream: { write: (msg) => logger.http?.(msg.trim()) ?? logger.debug(msg.trim()) },
    })
  );

  // Static uploads (local Cloudinary fallback)
  app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

  // Health
  app.get('/api/health', (req, res) =>
    ok(res, {
      status: 'ok',
      env: env.nodeEnv,
      transactions: transactionsSupported(),
      time: new Date().toISOString(),
    })
  );

  // API
  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
