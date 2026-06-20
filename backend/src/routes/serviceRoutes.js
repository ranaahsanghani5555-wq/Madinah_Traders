import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { serviceCreate, serviceUpdate } from '../validators/serviceValidators.js';
import * as ctrl from '../controllers/serviceController.js';

const router = Router();
router.get('/', auth, ctrl.listServices);
router.get('/:id', auth, ctrl.getService);
router.post('/', auth, validate(serviceCreate), ctrl.createService);
router.patch('/:id', auth, validate(serviceUpdate), ctrl.updateService);
router.delete('/:id', auth, adminOnly, ctrl.deleteService);

export default router;
