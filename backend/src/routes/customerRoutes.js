import { Router } from 'express';
import { Customer } from '../models/Customer.js';
import { crudFactory } from '../utils/crudFactory.js';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { customerCreate, customerUpdate } from '../validators/masterValidators.js';

const c = crudFactory({
  Model: Customer,
  name: 'Customer',
  searchFields: ['name', 'shopName', 'phone', 'city'],
  filterFields: ['isActive', 'type', 'city', 'status'],
  defaultSort: 'name',
});

const router = Router();
router.get('/', auth, c.list);
router.get('/:id', auth, c.getOne);
// Phase 2: admin CRUD. Phase 4 extends POST so users can submit → pending.
router.post('/', auth, adminOnly, validate(customerCreate), c.create);
router.patch('/:id', auth, adminOnly, validate(customerUpdate), c.update);
router.delete('/:id', auth, adminOnly, c.remove);

export default router;
