import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import UserLayout from './layouts/UserLayout.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { LoadingState } from './components/States.jsx';

// Login stays eager (first paint / unauthenticated entry point).
import Login from './pages/Login.jsx';

// Everything behind auth is code-split into its own chunk and loaded on demand.
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const UserDashboard = lazy(() => import('./pages/user/UserDashboard.jsx'));
const Categories = lazy(() => import('./pages/admin/Categories.jsx'));
const Suppliers = lazy(() => import('./pages/admin/Suppliers.jsx'));
const Customers = lazy(() => import('./pages/admin/Customers.jsx'));
const Employees = lazy(() => import('./pages/admin/Employees.jsx'));
const Products = lazy(() => import('./pages/admin/Products.jsx'));
const Stock = lazy(() => import('./pages/admin/Stock.jsx'));
const Purchases = lazy(() => import('./pages/transactions/Purchases.jsx'));
const Sales = lazy(() => import('./pages/transactions/Sales.jsx'));
const Distributions = lazy(() => import('./pages/transactions/Distributions.jsx'));
const Orders = lazy(() => import('./pages/transactions/Orders.jsx'));
const Payments = lazy(() => import('./pages/transactions/Payments.jsx'));
const Expenses = lazy(() => import('./pages/transactions/Expenses.jsx'));
const Approvals = lazy(() => import('./pages/admin/Approvals.jsx'));
const AttendanceAdmin = lazy(() => import('./pages/admin/AttendanceAdmin.jsx'));
const Services = lazy(() => import('./pages/admin/Services.jsx'));
const Contacts = lazy(() => import('./pages/admin/Contacts.jsx'));
const Reports = lazy(() => import('./pages/admin/Reports.jsx'));
const Statements = lazy(() => import('./pages/admin/Statements.jsx'));
const Returns = lazy(() => import('./pages/admin/Returns.jsx'));
const Settings = lazy(() => import('./pages/admin/Settings.jsx'));
const AuditLogs = lazy(() => import('./pages/admin/AuditLogs.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const ProductsView = lazy(() => import('./pages/user/ProductsView.jsx'));
const MySubmissions = lazy(() => import('./pages/user/MySubmissions.jsx'));
const Attendance = lazy(() => import('./pages/user/Attendance.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingState label="Loading…" />}>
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
          <Route path="returns" element={<Returns />} />
          <Route path="services" element={<Services />} />
          <Route path="approvals" element={<Approvals />} />
          <Route path="reports" element={<Reports />} />
          <Route path="statements" element={<Statements />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="audit-logs" element={<AuditLogs />} />
          <Route path="settings" element={<Settings />} />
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
      </Suspense>
    </ErrorBoundary>
  );
}
