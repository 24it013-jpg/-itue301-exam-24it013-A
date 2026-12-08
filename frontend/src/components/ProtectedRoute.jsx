import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Wraps a page and only renders it when the user is logged in.
// If allowedRoles is given, the user's role must be in that list.
function ProtectedRoute({ children, allowedRoles }) {
  const { customer, token, role } = useAuth();

  if (!token || !customer) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
