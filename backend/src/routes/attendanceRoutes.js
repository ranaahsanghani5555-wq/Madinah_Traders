import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { upsertAttendanceSchema } from '../validators/attendanceValidators.js';
import * as ctrl from '../controllers/attendanceController.js';

const router = Router();

// Employee self-service
router.post('/check-in', auth, ctrl.checkIn);
router.post('/check-out', auth, ctrl.checkOut);
router.get('/me', auth, ctrl.myAttendance);

// Admin
router.get('/', auth, adminOnly, ctrl.listAttendance);
router.patch('/', auth, adminOnly, validate(upsertAttendanceSchema), ctrl.upsertAttendance);

export default router;
