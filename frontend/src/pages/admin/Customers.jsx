import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { Upload } from 'lucide-react';
import CrudPage from '../../components/CrudPage.jsx';
import CsvImportModal from '../../components/CsvImportModal.jsx';
import StatusBadge, { BoolBadge } from '../../components/StatusBadge.jsx';
import { customersApi, importApi } from '../../api/resources.js';
import { customerSchema } from '../../utils/schemas.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatMoney } from '../../utils/format.js';

const TYPE_TONE = { retail: 'mt-pill-secondary', wholesale: 'mt-pill-info', distributor: 'mt-pill-primary' };
const CUST_FIELDS = ['name', 'shopName', 'phone', 'email', 'city', 'type', 'openingBalance', 'creditLimit'];

export default function Customers() {
  const { isAdmin } = useAuth();
  const [importing, setImporting] = useState(false);
  return (
    <>
    <CrudPage
      title="Customers"
      subtitle="Customer records (receivables)"
      queryKey="customers"
      api={customersApi}
      canCreate
      canEdit={isAdmin}
      createLabel={isAdmin ? '+ Add Customer' : '+ Submit Customer'}
      searchPlaceholder="Search customers…"
      headerActions={isAdmin && (
        <Button variant="outline-secondary" className="d-inline-flex align-items-center gap-1" onClick={() => setImporting(true)}>
          <Upload size={15} /> Import
        </Button>
      )}
      columns={[
        { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'shopName', header: 'Shop' },
        { key: 'phone', header: 'Phone' },
        { key: 'type', header: 'Type', render: (r) => <span className={`mt-pill text-capitalize ${TYPE_TONE[r.type] || 'mt-pill-secondary'}`}>{r.type}</span> },
        { key: 'currentBalance', header: 'Receivable', render: (r) => formatMoney(r.currentBalance) },
        { key: 'status', header: 'Approval', sortable: false, render: (r) => <StatusBadge value={r.status} /> },
        { key: 'isActive', header: 'Status', render: (r) => <BoolBadge value={r.isActive} /> },
      ]}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 6 },
        { name: 'shopName', label: 'Shop Name', col: 6 },
        { name: 'phone', label: 'Phone', col: 6 },
        { name: 'email', label: 'Email', type: 'email', col: 6 },
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          required: true,
          options: [
            { value: 'retail', label: 'Retail' },
            { value: 'wholesale', label: 'Wholesale' },
            { value: 'distributor', label: 'Distributor' },
          ],
          col: 6,
        },
        { name: 'city', label: 'City', col: 6 },
        { name: 'openingBalance', label: 'Opening Balance (receivable)', type: 'number', step: '0.01', col: 6 },
        { name: 'creditLimit', label: 'Credit Limit', type: 'number', step: '0.01', col: 6 },
        { name: 'address', label: 'Address', type: 'textarea', col: 12 },
        { name: 'notes', label: 'Notes', type: 'textarea', col: 12 },
        { name: 'isActive', label: 'Active', type: 'checkbox', col: 12 },
      ]}
      schema={customerSchema}
      defaultValues={{ name: '', type: 'retail', openingBalance: 0, creditLimit: 0, isActive: true }}
      toFormValues={(r) => ({
        name: r.name,
        shopName: r.shopName || '',
        phone: r.phone || '',
        email: r.email || '',
        type: r.type,
        city: r.city || '',
        openingBalance: r.openingBalance || 0,
        creditLimit: r.creditLimit || 0,
        address: r.address || '',
        notes: r.notes || '',
        isActive: r.isActive,
      })}
    />
    {importing && (
      <CsvImportModal
        show
        title="Import Customers"
        fields={CUST_FIELDS}
        sample={'name,phone,city,type,openingBalance\nAli Traders,0300-1234567,Lahore,wholesale,0'}
        importFn={importApi.customers}
        queryKey="customers"
        onClose={() => setImporting(false)}
      />
    )}
    </>
  );
}
