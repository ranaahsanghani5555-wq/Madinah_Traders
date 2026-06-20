import {
  purchasesApi,
  salesApi,
  distributionsApi,
  ordersApi,
  paymentsApi,
  expensesApi,
  customersApi,
} from '../api/resources.js';

/** Maps approvable model names to their API + display config. */
export const TXN_REGISTRY = {
  Purchase: { api: purchasesApi, numberField: 'purchaseNo', partyLabel: 'Supplier', partyKey: 'supplier', partyType: 'supplier', priceField: 'purchasePrice', showPaid: true, lineItems: true },
  Sale: { api: salesApi, numberField: 'invoiceNo', partyLabel: 'Customer', partyKey: 'customer', partyType: 'customer', priceField: 'salePrice', showPaid: true, lineItems: true },
  Distribution: { api: distributionsApi, numberField: 'distributionNo', partyLabel: 'Customer', partyKey: 'customer', partyType: 'customer', priceField: 'salePrice', showBilled: true, showRoute: true, lineItems: true },
  Order: { api: ordersApi, numberField: 'orderNo', partyLabel: 'Customer', partyKey: 'customer', partyType: 'customer', priceField: 'salePrice', lineItems: true },
  Payment: { api: paymentsApi, numberField: 'paymentNo', partyLabel: 'Party', lineItems: false },
  Expense: { api: expensesApi, numberField: 'expenseNo', partyLabel: 'Category', lineItems: false },
  Customer: { api: customersApi, numberField: '_id', partyLabel: 'Customer', lineItems: false },
};
