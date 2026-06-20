import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { queue } from '../controllers/approvalController.js';
import { approve, reject } from '../controllers/transactionController.js';
import { rejectSchema } from '../validators/transactionValidators.js';

const router = Router();

router.get('/', auth, adminOnly, queue);
router.patch('/:model/:id/approve', auth, adminOnly, approve);
router.patch('/:model/:id/reject', auth, adminOnly, validate(rejectSchema), reject);

export default router;
