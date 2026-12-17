'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/api/contract';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';

export function RequireRole({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly UserRole[];
  children?: ReactNode;
}) {
  const { user, isLoadingSession } = useAuthSession();
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingSession && user && !allowedRoles.includes(user.role)) {
      router.replace(ROUTES.forbidden);
    }
  }, [allowedRoles, isLoadingSession, router, user]);

  if (isLoadingSession) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8 text-sm text-slate-500">
        {fr.states.loadingSession}
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return children;
}
