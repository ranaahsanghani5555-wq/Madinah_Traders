import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { adminOnly } from '../middlewares/role.js';
import { validate } from '../middlewares/validate.js';
import { uploadImages } from '../middlewares/upload.js';
import { productCreate, productUpdate } from '../validators/masterValidators.js';
import * as ctrl from '../controllers/productController.js';

const router = Router();

router.get('/', auth, ctrl.listProducts);
router.get('/:id', auth, ctrl.getProduct);
router.post(
  '/',
  auth,
  adminOnly,
  uploadImages.array('images', 6),
  validate(productCreate),
  ctrl.createProduct
);
router.patch(
  '/:id',
  auth,
  adminOnly,
  uploadImages.array('images', 6),
  validate(productUpdate),
  ctrl.updateProduct
);
router.delete('/:id', auth, adminOnly, ctrl.deleteProduct);

export default router;
