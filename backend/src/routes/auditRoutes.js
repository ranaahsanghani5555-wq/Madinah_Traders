import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { listAuditLogs } from '../controllers/auditController.js';

const router = Router();
router.get('/', auth, adminOnly, listAuditLogs);

export default router;
