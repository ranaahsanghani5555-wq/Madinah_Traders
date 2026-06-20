import { Router } from 'express';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import productRoutes from './productRoutes.js';
import supplierRoutes from './supplierRoutes.js';
import customerRoutes from './customerRoutes.js';
import employeeRoutes from './employeeRoutes.js';
import stockRoutes from './stockRoutes.js';

export const apiRouter = Router();

apiRouter.get('/', (req, res) =>
  res.json({ success: true, data: { message: 'Madina Traders API' } })
);

// Phase 1
apiRouter.use('/auth', authRoutes);

// Phase 2 — master data
apiRouter.use('/categories', categoryRoutes);
apiRouter.use('/products', productRoutes);
apiRouter.use('/suppliers', supplierRoutes);
apiRouter.use('/customers', customerRoutes);
apiRouter.use('/employees', employeeRoutes);
apiRouter.use('/stock', stockRoutes);

// Mounted in later phases:
// Phase 3+: purchases, sales, distributions, orders, payments, expenses,
//           approvals, attendance, services, contacts, notifications,
//           reports, settings, audit-logs
