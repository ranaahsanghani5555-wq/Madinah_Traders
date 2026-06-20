import { Router } from 'express';
import { Employee } from '../models/Employee.js';
import { crudFactory } from '../utils/crudFactory.js';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { employeeCreate, employeeUpdate } from '../validators/masterValidators.js';

const c = crudFactory({
  Model: Employee,
  name: 'Employee',
  searchFields: ['name', 'cnic', 'phone', 'designation', 'department'],
  filterFields: ['isActive', 'department', 'designation'],
  populate: [{ path: 'user', select: 'name email role' }],
  defaultSort: 'name',
});

const router = Router();
// Employees are admin-only across the board (not visible to users).
router.get('/', auth, adminOnly, c.list);
router.get('/:id', auth, adminOnly, c.getOne);
router.post('/', auth, adminOnly, validate(employeeCreate), c.create);
router.patch('/:id', auth, adminOnly, validate(employeeUpdate), c.update);
router.delete('/:id', auth, adminOnly, c.remove);

export default router;
