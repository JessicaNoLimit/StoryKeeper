import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { LoadingScreen } from '../components/LoadingScreen.jsx';

export function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <LoadingScreen
        title="Preparando la entrada"
        description="Estamos revisando tu sesión antes de mostrar esta pantalla."
      />
    );
  }

  if (isAuthenticated) {
    const fromPath = location.state?.from?.pathname;
    const redirectTo = fromPath?.startsWith('/app') ? fromPath : '/app/journal';
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
