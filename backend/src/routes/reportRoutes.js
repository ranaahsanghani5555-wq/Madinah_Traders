import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import * as ctrl from '../controllers/reportController.js';

const router = Router();

// Admin dashboard KPIs + user dashboard
router.get('/dashboard', auth, adminOnly, ctrl.adminDashboard);
router.get('/my-dashboard', auth, ctrl.myDashboard);

// Reports (admin)
router.get('/sales', auth, adminOnly, ctrl.salesReport);
router.get('/purchases', auth, adminOnly, ctrl.purchasesReport);
router.get('/inventory', auth, adminOnly, ctrl.inventoryReport);
router.get('/profit', auth, adminOnly, ctrl.profitReport);
router.get('/receivables', auth, adminOnly, ctrl.receivablesReport);
router.get('/payables', auth, adminOnly, ctrl.payablesReport);
router.get('/expenses', auth, adminOnly, ctrl.expensesReport);
router.get('/attendance', auth, adminOnly, ctrl.attendanceReport);
router.get('/statement', auth, adminOnly, ctrl.partyStatement);

export default router;
