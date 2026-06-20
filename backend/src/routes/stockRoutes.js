import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { stockAdjustSchema } from '../validators/masterValidators.js';
import * as ctrl from '../controllers/stockController.js';

const router = Router();

router.get('/', auth, ctrl.listStock);
router.get('/:productId/movements', auth, ctrl.productMovements);
router.post('/adjust', auth, adminOnly, validate(stockAdjustSchema), ctrl.adjustStock);

export default router;
