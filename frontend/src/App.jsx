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
import Purchases from './pages/transactions/Purchases.jsx';
import Sales from './pages/transactions/Sales.jsx';
import Distributions from './pages/transactions/Distributions.jsx';
import Orders from './pages/transactions/Orders.jsx';
import Payments from './pages/transactions/Payments.jsx';
import Expenses from './pages/transactions/Expenses.jsx';
import Approvals from './pages/admin/Approvals.jsx';
import AttendanceAdmin from './pages/admin/AttendanceAdmin.jsx';
import Services from './pages/admin/Services.jsx';
import Contacts from './pages/admin/Contacts.jsx';
import Reports from './pages/admin/Reports.jsx';
import Notifications from './pages/Notifications.jsx';
import ProductsView from './pages/user/ProductsView.jsx';
import MySubmissions from './pages/user/MySubmissions.jsx';
import Attendance from './pages/user/Attendance.jsx';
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
        <Route path="attendance" element={<AttendanceAdmin />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="stock" element={<Stock />} />
        <Route path="suppliers" element={<Suppliers />} />
        <Route path="customers" element={<Customers />} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="sales" element={<Sales />} />
        <Route path="distributions" element={<Distributions />} />
        <Route path="orders" element={<Orders />} />
        <Route path="payments" element={<Payments />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="services" element={<Services />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="contacts" element={<Contacts />} />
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
        <Route path="sales/new" element={<Sales />} />
        <Route path="orders/new" element={<Orders />} />
        <Route path="distributions" element={<Distributions />} />
        <Route path="customers" element={<Customers />} />
        <Route path="my-submissions" element={<MySubmissions />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
