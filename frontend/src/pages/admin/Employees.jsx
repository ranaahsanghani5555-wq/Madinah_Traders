import CrudPage from '../../components/CrudPage.jsx';
import { BoolBadge } from '../../components/StatusBadge.jsx';
import { employeesApi } from '../../api/resources.js';
import { employeeSchema } from '../../utils/schemas.js';
import { formatMoney, formatDate } from '../../utils/format.js';

export default function Employees() {
  return (
    <CrudPage
      title="Employees"
      subtitle="Staff records"
      queryKey="employees"
      api={employeesApi}
      canWrite
      searchPlaceholder="Search employees…"
      columns={[
        { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'designation', header: 'Designation' },
        { key: 'department', header: 'Department' },
        { key: 'phone', header: 'Phone' },
        { key: 'salary', header: 'Salary', render: (r) => formatMoney(r.salary) },
        { key: 'joiningDate', header: 'Joined', render: (r) => formatDate(r.joiningDate) },
        { key: 'isActive', header: 'Status', render: (r) => <BoolBadge value={r.isActive} /> },
      ]}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 6 },
        { name: 'fatherName', label: 'Father Name', col: 6 },
        { name: 'cnic', label: 'CNIC', col: 6 },
        { name: 'phone', label: 'Phone', col: 6 },
        { name: 'email', label: 'Email', type: 'email', col: 6 },
        { name: 'designation', label: 'Designation', col: 6 },
        { name: 'department', label: 'Department', col: 6 },
        { name: 'salary', label: 'Salary', type: 'number', step: '0.01', col: 6 },
        { name: 'joiningDate', label: 'Joining Date', type: 'date', col: 6 },
        { name: 'address', label: 'Address', type: 'textarea', col: 12 },
        { name: 'isActive', label: 'Active', type: 'checkbox', col: 12 },
      ]}
      schema={employeeSchema}
      defaultValues={{ name: '', salary: 0, isActive: true }}
      toFormValues={(r) => ({
        name: r.name,
        fatherName: r.fatherName || '',
        cnic: r.cnic || '',
        phone: r.phone || '',
        email: r.email || '',
        designation: r.designation || '',
        department: r.department || '',
        salary: r.salary || 0,
        joiningDate: r.joiningDate ? r.joiningDate.slice(0, 10) : '',
        address: r.address || '',
        isActive: r.isActive,
      })}
    />
  );
}
