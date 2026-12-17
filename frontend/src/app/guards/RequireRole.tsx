import { Navigate, Outlet, type ReactNode } from 'react-router-dom';
import type { UserRole } from '@/api/contract';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';

export function RequireRole({ allowedRoles, children: _children }: { allowedRoles: readonly UserRole[]; children?: ReactNode }) {
  const { user, isLoadingSession } = useAuthSession();

  if (isLoadingSession) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8 text-sm text-slate-500">
        {fr.states.loadingSession}
      </div>
    );
  }

  if (!user) {
    return <Navigate to={ROUTES.login} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.forbidden} replace />;
  }

  return <Outlet />;
}
