// import { Navigate, useLocation } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import { PageLoader } from '../common/Loading';

// const ProtectedRoute = ({ 
//   children, 
//   requireAuth = true,
//   requireAdmin = false,
//   redirectTo = '/auth/login',
// }) => {
//   const { isAuthenticated, isAdmin, loading } = useAuth();
//   const location = useLocation();

//   // Show loading while checking auth status
//   if (loading) {
//     return <PageLoader message="Checking authentication..." />;
//   }

//   // Require authentication
//   if (requireAuth && !isAuthenticated) {
//     return <Navigate to={redirectTo} state={{ from: location }} replace />;
//   }

//   // Require admin role
//   if (requireAdmin && !isAdmin) {
//     return <Navigate to="/" replace />;
//   }

//   return children;
// };

// export default ProtectedRoute;


// !===============================================



import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../common/Loading';

const ProtectedRoute = ({ 
  children, 
  requireAuth = true,
  requireAdmin = false,
  redirectTo = '/auth/login',
}) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  // Show loading while checking auth status
  if (loading) {
    return <PageLoader message="Checking authentication..." />;
  }

  // Require authentication
  if (requireAuth && !isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  // Require admin role
  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Use Outlet for nested routes, children for wrapping
  return children ? children : <Outlet />;
};

export default ProtectedRoute;