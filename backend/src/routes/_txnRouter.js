import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { makeTxnController } from '../controllers/transactionController.js';

/** Standard CRUD router for a transactional model (create = user→pending / admin→approved). */
export function makeTxnRouter(modelName, createSchema, updateSchema = createSchema) {
  const ctrl = makeTxnController(modelName);
  const router = Router();
  router.get('/', auth, ctrl.list);
  router.get('/:id', auth, ctrl.getOne);
  router.post('/', auth, validate(createSchema), ctrl.create);
  router.patch('/:id', auth, validate(updateSchema), ctrl.update);
  router.delete('/:id', auth, adminOnly, ctrl.remove);
  return router;
}
