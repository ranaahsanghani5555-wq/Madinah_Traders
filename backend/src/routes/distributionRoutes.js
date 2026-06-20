import { makeTxnRouter } from './_txnRouter.js';
import { distributionCreate } from '../validators/transactionValidators.js';

export default makeTxnRouter('Distribution', distributionCreate);
