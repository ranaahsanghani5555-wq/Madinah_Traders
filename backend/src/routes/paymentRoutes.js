import { makeTxnRouter } from './_txnRouter.js';
import { paymentCreate } from '../validators/transactionValidators.js';

export default makeTxnRouter('Payment', paymentCreate);
