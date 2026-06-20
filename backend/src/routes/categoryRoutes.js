import { Router } from 'express';
import { Category } from '../models/Category.js';
import { crudFactory } from '../utils/crudFactory.js';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { categoryCreate, categoryUpdate } from '../validators/masterValidators.js';

const c = crudFactory({
  Model: Category,
  name: 'Category',
  searchFields: ['name', 'description'],
  filterFields: ['isActive', 'parent'],
  populate: [{ path: 'parent', select: 'name' }],
  defaultSort: 'name',
});

const router = Router();
router.get('/', auth, c.list);
router.get('/:id', auth, c.getOne);
router.post('/', auth, adminOnly, validate(categoryCreate), c.create);
router.patch('/:id', auth, adminOnly, validate(categoryUpdate), c.update);
router.delete('/:id', auth, adminOnly, c.remove);

export default router;
