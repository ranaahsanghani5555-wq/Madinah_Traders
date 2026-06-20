import { makeTxnRouter } from './_txnRouter.js';
import { purchaseCreate } from '../validators/transactionValidators.js';

export default makeTxnRouter('Purchase', purchaseCreate);
