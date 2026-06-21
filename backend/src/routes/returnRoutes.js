import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { listReturns, createReturn } from '../controllers/returnController.js';

const router = Router();
router.get('/', auth, adminOnly, listReturns);
router.post('/', auth, adminOnly, createReturn);

export default router;
