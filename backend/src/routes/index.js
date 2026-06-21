import { Router } from 'express';
import authRoutes from './authRoutes.js';
import categoryRoutes from './categoryRoutes.js';
import productRoutes from './productRoutes.js';
import supplierRoutes from './supplierRoutes.js';
import customerRoutes from './customerRoutes.js';
import employeeRoutes from './employeeRoutes.js';
import stockRoutes from './stockRoutes.js';
import purchaseRoutes from './purchaseRoutes.js';
import saleRoutes from './saleRoutes.js';
import distributionRoutes from './distributionRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import returnRoutes from './returnRoutes.js';
import approvalRoutes from './approvalRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import serviceRoutes from './serviceRoutes.js';
import contactRoutes from './contactRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import reportRoutes from './reportRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import auditRoutes from './auditRoutes.js';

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

// Phase 3 — transactions (+ Phase 4 approvals)
apiRouter.use('/purchases', purchaseRoutes);
apiRouter.use('/sales', saleRoutes);
apiRouter.use('/distributions', distributionRoutes);
apiRouter.use('/orders', orderRoutes);
apiRouter.use('/payments', paymentRoutes);
apiRouter.use('/expenses', expenseRoutes);
apiRouter.use('/returns', returnRoutes);
apiRouter.use('/approvals', approvalRoutes);

// Phase 5 — attendance
apiRouter.use('/attendance', attendanceRoutes);

// Phase 6 — services, contacts, notifications
apiRouter.use('/services', serviceRoutes);
apiRouter.use('/contacts', contactRoutes);
apiRouter.use('/notifications', notificationRoutes);

// Phase 7 — reports & dashboards
apiRouter.use('/reports', reportRoutes);

// Phase 8 — settings & audit logs
apiRouter.use('/settings', settingsRoutes);
apiRouter.use('/audit-logs', auditRoutes);
