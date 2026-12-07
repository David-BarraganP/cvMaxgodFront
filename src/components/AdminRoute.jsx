 import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Solo deja pasar a administradores. Es una comodidad de la interfaz:
// la protección real está en el backend (verifyJwt + verifyAdmin).
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.rol !== 'admin') return <Navigate to="/" replace />;

  return children;
};

export default AdminRoute;
