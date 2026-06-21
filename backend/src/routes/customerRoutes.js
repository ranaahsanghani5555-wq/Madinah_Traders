import { Router } from 'express';
import { Customer } from '../models/Customer.js';
import { crudFactory } from '../utils/crudFactory.js';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { customerCreate, customerUpdate } from '../validators/masterValidators.js';
import { createCustomer } from '../controllers/customerController.js';
import { importCustomers } from '../controllers/importController.js';

const c = crudFactory({
  Model: Customer,
  name: 'Customer',
  searchFields: ['name', 'shopName', 'phone', 'city'],
  filterFields: ['isActive', 'type', 'city', 'status'],
  defaultSort: 'name',
});

const router = Router();
router.post('/import', auth, adminOnly, importCustomers);
router.get('/', auth, c.list);
router.get('/:id', auth, c.getOne);
// Any authenticated user may create: admins → approved, employees → pending.
router.post('/', auth, validate(customerCreate), createCustomer);
router.patch('/:id', auth, adminOnly, validate(customerUpdate), c.update);
router.delete('/:id', auth, adminOnly, c.remove);

export default router;
