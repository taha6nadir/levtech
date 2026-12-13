import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';

/** Simple route guard: sends signed-out visitors home and blocks the wrong role. */
export default function RequireRole({ role, children }) {
  const { isLoggedIn, hasRole } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  if (!hasRole(role)) return <Navigate to="/" replace />;

  return children;
}
