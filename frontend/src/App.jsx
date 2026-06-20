import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import UserLayout from './layouts/UserLayout.jsx';
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import UserDashboard from './pages/user/UserDashboard.jsx';
import Categories from './pages/admin/Categories.jsx';
import Suppliers from './pages/admin/Suppliers.jsx';
import Customers from './pages/admin/Customers.jsx';
import Employees from './pages/admin/Employees.jsx';
import Products from './pages/admin/Products.jsx';
import Stock from './pages/admin/Stock.jsx';
import ProductsView from './pages/user/ProductsView.jsx';
import Placeholder from './pages/Placeholder.jsx';

const ph = (title, phase) => <Placeholder title={title} phase={phase} />;

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin area */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="employees" element={<Employees />} />
        <Route path="attendance" element={ph('Attendance', 'Phase 5')} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="stock" element={<Stock />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="customers" element={<Customers />} />
        <Route path="purchases" element={ph('Purchases', 'Phase 3')} />
        <Route path="sales" element={ph('Sales', 'Phase 3')} />
        <Route path="distributions" element={ph('Distributions', 'Phase 3')} />
        <Route path="orders" element={ph('Orders', 'Phase 3')} />
        <Route path="payments" element={ph('Payments', 'Phase 3')} />
        <Route path="expenses" element={ph('Expenses', 'Phase 3')} />
        <Route path="services" element={ph('Services', 'Phase 6')} />
        <Route path="approvals" element={ph('Approvals', 'Phase 4')} />
        <Route path="reports" element={ph('Reports', 'Phase 7')} />
        <Route path="notifications" element={ph('Notifications', 'Phase 6')} />
        <Route path="contacts" element={ph('Contacts', 'Phase 6')} />
        <Route path="audit-logs" element={ph('Audit Logs', 'Phase 8')} />
        <Route path="settings" element={ph('Settings', 'Phase 8')} />
      </Route>

      {/* User area */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="products" element={<ProductsView />} />
        <Route path="stock" element={<Stock />} />
        <Route path="sales/new" element={ph('New Sale', 'Phase 3')} />
        <Route path="orders/new" element={ph('New Order', 'Phase 3')} />
        <Route path="distributions" element={ph('Distributions', 'Phase 3')} />
        <Route path="customers" element={ph('Customers', 'Phase 3')} />
        <Route path="my-submissions" element={ph('My Submissions', 'Phase 4')} />
        <Route path="attendance" element={ph('Attendance', 'Phase 5')} />
        <Route path="notifications" element={ph('Notifications', 'Phase 6')} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
