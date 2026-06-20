import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { contactCreate, contactUpdate } from '../validators/serviceValidators.js';
import * as ctrl from '../controllers/contactController.js';

const router = Router();
router.get('/', auth, ctrl.listContacts); // any authenticated user can view
router.post('/', auth, validate(contactCreate), ctrl.createContact);
router.patch('/:id', auth, adminOnly, validate(contactUpdate), ctrl.updateContactStatus);

export default router;
