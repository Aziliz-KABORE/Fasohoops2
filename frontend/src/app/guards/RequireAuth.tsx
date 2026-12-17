'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, isLoadingSession } = useAuthSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoadingSession && !user) {
      router.replace(`${ROUTES.login}?from=${encodeURIComponent(pathname)}`);
    }
  }, [isLoadingSession, pathname, router, user]);

  if (isLoadingSession) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-8 text-sm text-slate-500">
        {fr.states.loadingSession}
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return children;
}
