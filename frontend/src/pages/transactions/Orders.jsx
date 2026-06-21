import { Button, Spinner } from 'react-bootstrap';
import { ArrowRightLeft } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import TransactionListPage from '../../components/TransactionListPage.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { ordersApi, ordersExtra } from '../../api/resources.js';
import { apiError } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

function ConvertButton({ order }) {
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: () => ordersExtra.convertToSale(order._id),
    onSuccess: (sale) => {
      toast.success(`Converted to sale ${sale.invoiceNo}`);
      qc.invalidateQueries();
    },
    onError: (e) => toast.error(apiError(e)),
  });
  if (order.status !== 'approved' || order.fulfillmentStatus !== 'open') return null;
  return (
    <Button size="sm" variant="outline-success" className="d-inline-flex align-items-center gap-1" disabled={mut.isPending} onClick={() => mut.mutate()}>
      {mut.isPending ? <Spinner animation="border" size="sm" /> : <ArrowRightLeft size={14} />} Sale
    </Button>
  );
}

export default function Orders() {
  const { isAdmin } = useAuth();
  return (
    <TransactionListPage
      cfg={{
        title: 'Orders',
        subtitle: 'Customer order requests (convert to a sale to move stock)',
        modelName: 'Order',
        api: ordersApi,
        numberField: 'orderNo',
        partyLabel: 'Customer',
        partyKey: 'customer',
        canCreate: true,
        formCfg: { partyType: 'customer', priceField: 'salePrice' },
        columns: [
          { key: 'fulfillmentStatus', header: 'Fulfillment', render: (r) => <StatusBadge value={r.fulfillmentStatus} /> },
          ...(isAdmin
            ? [{ key: '_convert', header: '', render: (r) => <ConvertButton order={r} /> }]
            : []),
        ],
      }}
    />
  );
}
