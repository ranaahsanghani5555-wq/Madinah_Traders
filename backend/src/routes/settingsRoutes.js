import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { settingsUpdate } from '../validators/settingsValidators.js';
import { getSettings, getPublicSettings, updateSettings } from '../controllers/settingsController.js';

const router = Router();
router.get('/public', auth, getPublicSettings);
router.get('/', auth, adminOnly, getSettings);
router.patch('/', auth, adminOnly, validate(settingsUpdate), updateSettings);

export default router;
