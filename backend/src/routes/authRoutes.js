import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import * as ctrl from '../controllers/authController.js';
import {
  loginSchema,
  registerSchema,
  refreshSchema,
  changePasswordSchema,
} from '../validators/authValidators.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: 'Too many attempts, try again later', code: 'RATE_LIMITED' } },
});

router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.post('/refresh', authLimiter, validate(refreshSchema), ctrl.refresh);
router.post('/logout', auth, ctrl.logout);
router.get('/me', auth, ctrl.me);
router.post('/register', auth, adminOnly, validate(registerSchema), ctrl.register);
router.patch('/change-password', auth, validate(changePasswordSchema), ctrl.changePassword);

export default router;
