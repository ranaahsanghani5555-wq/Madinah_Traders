import { Routes, Route, Navigate } from 'react-router-dom';

// Phase 0 placeholder. Real routing/guards/layouts arrive in Phase 1.
function LoginPlaceholder() {
  return (
    <div className="mt-auth-wrap">
      <div className="card shadow-lg p-4" style={{ width: 380 }}>
        <h4 className="mt-brand text-center mb-1">Madina Munawara Traders</h4>
        <p className="text-muted text-center small mb-3">Business Management System</p>
        <div className="alert alert-info py-2 small mb-0">
          Phase 0 scaffold is live. Authentication UI arrives in Phase 1.
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPlaceholder />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
