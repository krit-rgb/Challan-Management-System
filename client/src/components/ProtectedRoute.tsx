
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  allowedRole?: 'police' | 'user';
}

const ProtectedRoute = ({
  allowedRole,
}: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={user.role === 'police' ? '/police' : '/dashboard'}
        replace
      />
    );
  }

  return <Outlet />;
};

export default ProtectedRoute;
