import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '@/api/contract';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';

export function RequireRole({ allowedRoles }: { allowedRoles: readonly UserRole[] }) {
  const { user, isLoadingSession } = useAuthSession();

  if (isLoadingSession) {
    return null;
  }

  if (!user) {
    return <Navigate to={ROUTES.login} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.forbidden} replace />;
  }

  return <Outlet />;
}
