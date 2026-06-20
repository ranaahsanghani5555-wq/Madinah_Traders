import TransactionListPage from '../../components/TransactionListPage.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { salesApi } from '../../api/resources.js';

export default function Sales() {
  return (
    <TransactionListPage
      cfg={{
        title: 'Sales',
        subtitle: 'Invoices to customers',
        modelName: 'Sale',
        api: salesApi,
        numberField: 'invoiceNo',
        partyLabel: 'Customer',
        partyKey: 'customer',
        canCreate: true,
        formCfg: { partyType: 'customer', priceField: 'salePrice', showPaid: true },
        columns: [
          { key: 'paymentStatus', header: 'Payment', render: (r) => <StatusBadge value={r.paymentStatus} /> },
        ],
      }}
    />
  );
}
