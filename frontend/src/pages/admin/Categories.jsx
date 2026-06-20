import { useQuery } from '@tanstack/react-query';
import CrudPage from '../../components/CrudPage.jsx';
import { BoolBadge } from '../../components/StatusBadge.jsx';
import { categoriesApi } from '../../api/resources.js';
import { categorySchema } from '../../utils/schemas.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Categories() {
  const { isAdmin } = useAuth();
  const { data: cats } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoriesApi.list({ limit: 200 }),
  });
  const parentOptions = (cats?.data || []).map((c) => ({ value: c._id, label: c.name }));

  return (
    <CrudPage
      title="Categories"
      subtitle="Product categories"
      queryKey="categories"
      api={categoriesApi}
      canWrite={isAdmin}
      searchPlaceholder="Search categories…"
      columns={[
        { key: 'name', header: 'Name', render: (r) => <strong>{r.name}</strong> },
        { key: 'description', header: 'Description' },
        { key: 'parent', header: 'Parent', render: (r) => r.parent?.name || '—' },
        { key: 'isActive', header: 'Status', render: (r) => <BoolBadge value={r.isActive} /> },
      ]}
      fields={[
        { name: 'name', label: 'Name', required: true, col: 6 },
        { name: 'parent', label: 'Parent Category', type: 'select', options: parentOptions, col: 6 },
        { name: 'description', label: 'Description', type: 'textarea', col: 12 },
        { name: 'isActive', label: 'Active', type: 'checkbox', col: 12 },
      ]}
      schema={categorySchema}
      defaultValues={{ name: '', description: '', parent: '', isActive: true }}
      toFormValues={(r) => ({
        name: r.name,
        description: r.description || '',
        parent: r.parent?._id || '',
        isActive: r.isActive,
      })}
    />
  );
}
