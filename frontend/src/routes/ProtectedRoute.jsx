import { Navigate, useLocation } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ role, children }) {
  const { isAuthenticated, isAdmin, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="vh-100 d-flex align-items-center justify-content-center">
        <Spinner animation="border" variant="success" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Admin-only route hit by a non-admin → bounce to their dashboard.
  if (role === 'admin' && !isAdmin) {
    return <Navigate to="/app/dashboard" replace />;
  }

  // Admins visiting the user area is fine (superset); users can't reach admin.
  void user;
  return children;
}
