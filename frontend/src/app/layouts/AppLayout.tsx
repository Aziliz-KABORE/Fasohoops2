'use client';

import { LogOut, MessageSquare, Moon, Sun, User, Users } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useAuthSession } from '@/app/providers';
import { ROUTES, getHomeRouteForRole } from '@/app/routes';
import { logoutApi } from '@/features/auth/api/authApi';
import { useTheme } from '@/shared/hooks/useTheme';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { FasoHoopsLogo } from '@/shared/ui/FasoHoopsLogo';
import { OfflineBanner } from '@/shared/ui/OfflineBanner';

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, clearSession } = useAuthSession();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Même si le POST /auth/logout échoue, la session locale doit être nettoyée.
    } finally {
      clearSession();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-surface-light dark:bg-[#0B0F19]">
      <OfflineBanner />
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <FasoHoopsLogo to={user ? getHomeRouteForRole(user.role) : ROUTES.home} />

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            {user ? <Badge tone="orange">{fr.roles[user.role]}</Badge> : null}
            <Link href={ROUTES.messages} aria-label={fr.nav.messages}>
              <Button variant="ghost">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{fr.nav.messages}</span>
              </Button>
            </Link>
            <Button variant="outline" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{fr.nav.logout}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:pb-8">{children}</main>

      <nav
        aria-label="Navigation espace connecté"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D] md:hidden"
      >
        <Link
          href={ROUTES.players}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-slate-600 dark:text-slate-300"
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.players}</span>
        </Link>
        <Link
          href={ROUTES.messages}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-slate-600 dark:text-slate-300"
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.messages}</span>
        </Link>
        <Link
          href={ROUTES.profile}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs text-brand-orange"
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.profile}</span>
        </Link>
      </nav>
    </div>
  );
}
