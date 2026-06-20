import { Router } from 'express';
import { Supplier } from '../models/Supplier.js';
import { crudFactory } from '../utils/crudFactory.js';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { supplierCreate, supplierUpdate } from '../validators/masterValidators.js';

const c = crudFactory({
  Model: Supplier,
  name: 'Supplier',
  searchFields: ['name', 'contactPerson', 'phone', 'city'],
  filterFields: ['isActive', 'city'],
  defaultSort: 'name',
});

const router = Router();
router.get('/', auth, c.list);
router.get('/:id', auth, c.getOne);
router.post('/', auth, adminOnly, validate(supplierCreate), c.create);
router.patch('/:id', auth, adminOnly, validate(supplierUpdate), c.update);
router.delete('/:id', auth, adminOnly, c.remove);

export default router;
