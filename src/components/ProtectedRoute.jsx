import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getToken } from '../api/http.js';
import { Spinner } from './ui.jsx';

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fog">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  if (!user && !getToken()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role === 'admin' && user && user.role !== 'ADMIN') {
    return <Navigate to="/403" replace />;
  }
  if (role === 'operator' && user && !(user.role === 'OPERATOR' || user.role === 'OPERATEUR')) {
    return <Navigate to="/403" replace />;
  }

  return children;
}
