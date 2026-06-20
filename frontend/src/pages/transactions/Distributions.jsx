import TransactionListPage from '../../components/TransactionListPage.jsx';
import { BoolBadge } from '../../components/StatusBadge.jsx';
import { distributionsApi } from '../../api/resources.js';

export default function Distributions() {
  return (
    <TransactionListPage
      cfg={{
        title: 'Distributions',
        subtitle: 'Goods dispatched on routes',
        modelName: 'Distribution',
        api: distributionsApi,
        numberField: 'distributionNo',
        partyLabel: 'Customer',
        partyKey: 'customer',
        canCreate: true,
        formCfg: { partyType: 'customer', priceField: 'salePrice', showBilled: true, showRoute: true },
        columns: [
          { key: 'billed', header: 'Billed', render: (r) => <BoolBadge value={r.billed} trueText="Billed" falseText="Free" /> },
        ],
      }}
    />
  );
}
