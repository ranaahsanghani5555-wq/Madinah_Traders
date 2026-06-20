/**
 * Seed routine. Two entry points:
 *   - seedDatabase(): reusable; clears owned collections and repopulates demo data.
 *   - CLI (`npm run seed` / `seed:mem`): connects, seeds, exits.
 *
 * Auto-runs on boot when using the ephemeral in-memory dev DB (see server.js),
 * so `npm run dev:mem` always has fresh demo data + working logins.
 *
 * Expanded phase by phase. Phase 1: admin + employee user.
 */
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { User } from './models/User.js';

export async function seedDatabase() {
  // ── Users ──────────────────────────────────────────────
  await User.deleteMany({});

  const admin = new User({
    name: 'System Admin',
    email: 'admin@madinatraders.com',
    phone: '0300-0000000',
    role: 'admin',
  });
  await admin.setPassword('Admin@123');
  await admin.save();

  const employeeUser = new User({
    name: 'Demo Employee',
    email: 'employee@madinatraders.com',
    phone: '0300-1111111',
    role: 'user',
  });
  await employeeUser.setPassword('User@123');
  await employeeUser.save();

  return { admin, employeeUser };
}

export function printCredentials() {
  logger.info('Demo logins:');
  logger.info('  Admin    -> admin@madinatraders.com / Admin@123');
  logger.info('  Employee -> employee@madinatraders.com / User@123');
}

// ── CLI entry ────────────────────────────────────────────
const isCli = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isCli) {
  (async () => {
    try {
      if (process.env.USE_MEMORY_DB === 'true' || process.env.MONGO_URI === 'memory') {
        const { startMemoryMongo } = await import('./config/devMongo.js');
        await startMemoryMongo();
        logger.warn('Seeding the EPHEMERAL in-memory DB — data vanishes when the process exits.');
      }
      await connectDB();
      logger.info('Seeding...');
      await seedDatabase();
      printCredentials();
      await disconnectDB();
      await mongoose.connection.close();
      process.exit(0);
    } catch (err) {
      logger.error(err);
      process.exit(1);
    }
  })();
}
