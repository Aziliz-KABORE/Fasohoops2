import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';

export function RequireAuth() {
  const { user, isLoadingSession } = useAuthSession();
  const location = useLocation();

  if (isLoadingSession) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8 text-sm text-slate-500">
        {fr.states.loadingSession}
      </div>
    );
  }

  if (!user) {
    return <Navigate to={ROUTES.login} state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
}
