import { makeTxnRouter } from './_txnRouter.js';
import { expenseCreate } from '../validators/transactionValidators.js';

export default makeTxnRouter('Expense', expenseCreate);
