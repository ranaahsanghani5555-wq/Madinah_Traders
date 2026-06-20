import CrudPage from '../../components/CrudPage.jsx';
import { BoolBadge } from '../../components/StatusBadge.jsx';
import { suppliersApi } from '../../api/resources.js';
import { supplierSchema } from '../../utils/schemas.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatMoney } from '../../utils/format.js';

export default function Suppliers() {
  const { isAdmin } = useAuth();
  return (
    <CrudPage
      title="Suppliers"
      subtitle="Supplier / company records (payables)"
      queryKey="suppliers"
      api={suppliersApi}
      canWrite={isAdmin}
      searchPlaceholder="Search suppliers…"
      columns={[
        { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'contactPerson', header: 'Contact' },
        { key: 'phone', header: 'Phone' },
        { key: 'city', header: 'City' },
        {
          key: 'currentBalance',
          header: 'Payable',
          render: (r) => formatMoney(r.currentBalance),
        },
        { key: 'isActive', header: 'Status', render: (r) => <BoolBadge value={r.isActive} /> },
      ]}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 6 },
        { name: 'contactPerson', label: 'Contact Person', col: 6 },
        { name: 'phone', label: 'Phone', col: 6 },
        { name: 'email', label: 'Email', type: 'email', col: 6 },
        { name: 'city', label: 'City', col: 6 },
        { name: 'taxId', label: 'Tax ID', col: 6 },
        { name: 'openingBalance', label: 'Opening Balance (payable)', type: 'number', step: '0.01', col: 6 },
        { name: 'address', label: 'Address', type: 'textarea', col: 12 },
        { name: 'notes', label: 'Notes', type: 'textarea', col: 12 },
        { name: 'isActive', label: 'Active', type: 'checkbox', col: 12 },
      ]}
      schema={supplierSchema}
      defaultValues={{ name: '', type: 'retail', openingBalance: 0, isActive: true }}
      toFormValues={(r) => ({
        name: r.name,
        contactPerson: r.contactPerson || '',
        phone: r.phone || '',
        email: r.email || '',
        city: r.city || '',
        taxId: r.taxId || '',
        openingBalance: r.openingBalance || 0,
        address: r.address || '',
        notes: r.notes || '',
        isActive: r.isActive,
      })}
    />
  );
}
