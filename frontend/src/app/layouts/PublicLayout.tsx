'use client';

import { Calendar, Moon, Sun, Users } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { ROUTES } from '@/app/routes';
import { useTheme } from '@/shared/hooks/useTheme';
import { fr } from '@/shared/i18n/fr';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { FasoHoopsLogo } from '@/shared/ui/FasoHoopsLogo';
import { OfflineBanner } from '@/shared/ui/OfflineBanner';

const navLinks = [
  { to: ROUTES.players, label: 'Joueurs' },
  { to: ROUTES.login, label: 'Espace club' },
  { to: ROUTES.events, label: 'Événements' },
  { to: ROUTES.offers, label: 'Recrutement' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-surface-light text-brand-navy dark:bg-[#0B0F19] dark:text-slate-100">
      <OfflineBanner />

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800/80 dark:bg-[#0D111D]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <FasoHoopsLogo />

          <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.to}
                aria-current={pathname === item.to ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  pathname === item.to || pathname.startsWith(`${item.to}/`)
                    ? 'bg-orange-50 text-brand-orange dark:bg-white/10 dark:text-white'
                    : 'text-slate-600 hover:text-brand-navy dark:text-slate-300 dark:hover:text-white',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <Link href={ROUTES.login}>
              <Button variant="ghost" className="hidden sm:inline-flex">
                {fr.nav.login}
              </Button>
            </Link>
            <Link href={ROUTES.register}>
              <Button variant="primary" className="rounded-pill px-5">
                S&apos;inscrire
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 md:pb-8">{children}</main>

      <footer className="hidden border-t border-slate-200 bg-white pt-10 pb-6 text-slate-600 dark:border-slate-800 dark:bg-[#0D111D] dark:text-slate-400 md:block">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-4">
          <div className="space-y-3">
            <FasoHoopsLogo />
            <p className="text-xs leading-relaxed">
              La plateforme nationale de recrutement de basketball du Burkina Faso, en partenariat
              avec la <strong className="text-brand-navy dark:text-white">FEBBA</strong>.
            </p>
            <div className="flex h-1 w-10 overflow-hidden rounded-full">
              <span className="w-1/2 bg-red-600" />
              <span className="w-1/2 bg-emerald-600" />
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Plateforme
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href={ROUTES.players} className="hover:text-brand-orange">
                  Explorer les joueurs
                </Link>
              </li>
              <li>
                <Link href={ROUTES.offers} className="hover:text-brand-orange">
                  Offres de recrutement
                </Link>
              </li>
              <li>
                <Link href={ROUTES.events} className="hover:text-brand-orange">
                  Calendrier &amp; Événements
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Compte
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href={ROUTES.register} className="hover:text-brand-orange">
                  Créer un compte
                </Link>
              </li>
              <li>
                <Link href={ROUTES.login} className="hover:text-brand-orange">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link href={ROUTES.dashboard} className="hover:text-brand-orange">
                  Tableau de bord
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Juridique
            </h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>Mentions légales</li>
              <li>Politique de confidentialité</li>
              <li>Protection des données</li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl items-center justify-between border-t border-slate-200/80 px-4 pt-5 text-xs dark:border-slate-800">
          <span>© 2026 FasoHoops.BF — Tous droits réservés. Partenaire officiel de la FEBBA.</span>
          <span className="flex items-center gap-1.5">
            Fait avec
            <span className="inline-block h-2 w-2 rounded-full bg-red-600" />
            <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-600" />
            au Burkina Faso
          </span>
        </div>
      </footer>

      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D111D] md:hidden"
      >
        <Link
          href={ROUTES.players}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.players}</span>
        </Link>
        <Link
          href={ROUTES.events}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.events}</span>
        </Link>
        <Link
          href={ROUTES.login}
          className="flex min-h-[52px] flex-col items-center justify-center gap-0.5 text-xs font-medium text-brand-orange"
        >
          <span>{fr.nav.login}</span>
        </Link>
      </nav>
    </div>
  );
}
