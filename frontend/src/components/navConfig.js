// Sidebar navigation definitions per role. `to` paths match App.jsx routes.

export const adminNav = [
  {
    section: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: '📊' }],
  },
  {
    section: 'People',
    items: [
      { to: '/admin/employees', label: 'Employees', icon: '👤' },
      { to: '/admin/attendance', label: 'Attendance', icon: '🗓️' },
    ],
  },
  {
    section: 'Catalog',
    items: [
      { to: '/admin/categories', label: 'Categories', icon: '🏷️' },
      { to: '/admin/products', label: 'Products', icon: '📦' },
      { to: '/admin/stock', label: 'Stock / Inventory', icon: '📉' },
    ],
  },
  {
    section: 'Parties',
    items: [
      { to: '/admin/suppliers', label: 'Suppliers', icon: '🏭' },
      { to: '/admin/customers', label: 'Customers', icon: '🧑‍🤝‍🧑' },
    ],
  },
  {
    section: 'Transactions',
    items: [
      { to: '/admin/purchases', label: 'Purchases', icon: '🛒' },
      { to: '/admin/sales', label: 'Sales', icon: '💵' },
      { to: '/admin/distributions', label: 'Distributions', icon: '🚚' },
      { to: '/admin/orders', label: 'Orders', icon: '📋' },
      { to: '/admin/payments', label: 'Payments', icon: '💳' },
      { to: '/admin/expenses', label: 'Expenses', icon: '🧾' },
      { to: '/admin/services', label: 'Services', icon: '🔧' },
    ],
  },
  {
    section: 'Control',
    items: [
      { to: '/admin/approvals', label: 'Approvals', icon: '✅' },
      { to: '/admin/reports', label: 'Reports', icon: '📈' },
      { to: '/admin/notifications', label: 'Notifications', icon: '🔔' },
      { to: '/admin/contacts', label: 'Contacts', icon: '📬' },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: '🗃️' },
      { to: '/admin/settings', label: 'Settings', icon: '⚙️' },
    ],
  },
];

export const userNav = [
  {
    section: 'Overview',
    items: [{ to: '/app/dashboard', label: 'Dashboard', icon: '📊' }],
  },
  {
    section: 'Catalog',
    items: [
      { to: '/app/products', label: 'Products', icon: '📦' },
      { to: '/app/stock', label: 'Stock', icon: '📉' },
    ],
  },
  {
    section: 'My Work',
    items: [
      { to: '/app/sales/new', label: 'New Sale', icon: '💵' },
      { to: '/app/orders/new', label: 'New Order', icon: '📋' },
      { to: '/app/distributions', label: 'Distributions', icon: '🚚' },
      { to: '/app/customers', label: 'Customers', icon: '🧑‍🤝‍🧑' },
      { to: '/app/my-submissions', label: 'My Submissions', icon: '🗂️' },
    ],
  },
  {
    section: 'Personal',
    items: [
      { to: '/app/attendance', label: 'Attendance', icon: '🗓️' },
      { to: '/app/notifications', label: 'Notifications', icon: '🔔' },
    ],
  },
];
