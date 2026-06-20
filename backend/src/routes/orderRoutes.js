import { auth } from '../middlewares/auth.js';
import { makeTxnRouter } from './_txnRouter.js';
import { orderCreate } from '../validators/transactionValidators.js';
import { convertToSale } from '../controllers/orderController.js';

const router = makeTxnRouter('Order', orderCreate);

// Order → Sale conversion (any authenticated user with an approved order;
// the resulting Sale auto-approves only for admins, otherwise lands pending).
router.post('/:id/convert-to-sale', auth, convertToSale);

export default router;
