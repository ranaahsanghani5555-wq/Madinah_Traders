import { makeTxnRouter } from './_txnRouter.js';
import { saleCreate } from '../validators/transactionValidators.js';

export default makeTxnRouter('Sale', saleCreate);
