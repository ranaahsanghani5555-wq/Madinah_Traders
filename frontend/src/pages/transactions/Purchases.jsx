import TransactionListPage from '../../components/TransactionListPage.jsx';
import { purchasesApi } from '../../api/resources.js';

export default function Purchases() {
  return (
    <TransactionListPage
      cfg={{
        title: 'Purchases',
        subtitle: 'Stock procurement from suppliers',
        modelName: 'Purchase',
        api: purchasesApi,
        numberField: 'purchaseNo',
        partyLabel: 'Supplier',
        partyKey: 'supplier',
        canCreate: true,
        formCfg: { partyType: 'supplier', priceField: 'purchasePrice', showPaid: true },
      }}
    />
  );
}
