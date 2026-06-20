import { Router } from 'express';

export const apiRouter = Router();

// Route modules are mounted here as phases are built.
// Phase 1: auth
// Phase 2: categories, products, suppliers, customers, employees, stock
// Phase 3+: purchases, sales, distributions, orders, payments, expenses,
//           approvals, attendance, services, contacts, notifications,
//           reports, settings, audit-logs

apiRouter.get('/', (req, res) =>
  res.json({ success: true, data: { message: 'Madina Traders API' } })
);
