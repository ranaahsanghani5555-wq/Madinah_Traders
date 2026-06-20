import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import * as ctrl from '../controllers/notificationController.js';

const router = Router();
router.get('/', auth, ctrl.listNotifications);
router.patch('/read-all', auth, ctrl.markAllRead);
router.patch('/:id/read', auth, ctrl.markRead);

export default router;
