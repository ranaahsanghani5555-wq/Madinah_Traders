// Sidebar navigation definitions per role. `to` paths match App.jsx routes.
// `icon` is a lucide-react component (rendered as <Icon size={18} />).
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Tag,
  Package,
  Boxes,
  Factory,
  Contact,
  ShoppingCart,
  Banknote,
  Truck,
  ClipboardList,
  CreditCard,
  ReceiptText,
  Wrench,
  BadgeCheck,
  BarChart3,
  Bell,
  Mail,
  ScrollText,
  Settings,
  FolderKanban,
  BookText,
  Undo2,
} from 'lucide-react';

export const adminNav = [
  {
    section: 'Overview',
    items: [{ to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'People',
    items: [
      { to: '/admin/employees', label: 'Employees', icon: Users },
      { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
    ],
  },
  {
    section: 'Catalog',
    items: [
      { to: '/admin/categories', label: 'Categories', icon: Tag },
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/stock', label: 'Stock / Inventory', icon: Boxes },
    ],
  },
  {
    section: 'Parties',
    items: [
      { to: '/admin/suppliers', label: 'Suppliers', icon: Factory },
      { to: '/admin/customers', label: 'Customers', icon: Contact },
    ],
  },
  {
    section: 'Transactions',
    items: [
      { to: '/admin/purchases', label: 'Purchases', icon: ShoppingCart },
      { to: '/admin/sales', label: 'Sales', icon: Banknote },
      { to: '/admin/distributions', label: 'Distributions', icon: Truck },
      { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
      { to: '/admin/expenses', label: 'Expenses', icon: ReceiptText },
      { to: '/admin/returns', label: 'Returns', icon: Undo2 },
      { to: '/admin/services', label: 'Services', icon: Wrench },
    ],
  },
  {
    section: 'Control',
    items: [
      { to: '/admin/approvals', label: 'Approvals', icon: BadgeCheck },
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
      { to: '/admin/statements', label: 'Statements', icon: BookText },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
      { to: '/admin/contacts', label: 'Contacts', icon: Mail },
      { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const userNav = [
  {
    section: 'Overview',
    items: [{ to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    section: 'Catalog',
    items: [
      { to: '/app/products', label: 'Products', icon: Package },
      { to: '/app/stock', label: 'Stock', icon: Boxes },
    ],
  },
  {
    section: 'My Work',
    items: [
      { to: '/app/sales/new', label: 'New Sale', icon: Banknote },
      { to: '/app/orders/new', label: 'New Order', icon: ClipboardList },
      { to: '/app/distributions', label: 'Distributions', icon: Truck },
      { to: '/app/customers', label: 'Customers', icon: Contact },
      { to: '/app/my-submissions', label: 'My Submissions', icon: FolderKanban },
    ],
  },
  {
    section: 'Personal',
    items: [
      { to: '/app/attendance', label: 'Attendance', icon: CalendarCheck },
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
    ],
  },
];
