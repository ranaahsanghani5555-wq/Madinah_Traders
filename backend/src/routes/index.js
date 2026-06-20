import { Router } from 'express';
import authRoutes from './authRoutes.js';

export const apiRouter = Router();

apiRouter.get('/', (req, res) =>
  res.json({ success: true, data: { message: 'Madina Traders API' } })
);

// Phase 1
apiRouter.use('/auth', authRoutes);

// Mounted in later phases:
// Phase 2: categories, products, suppliers, customers, employees, stock
// Phase 3+: purchases, sales, distributions, orders, payments, expenses,
//           approvals, attendance, services, contacts, notifications,
//           reports, settings, audit-logs
