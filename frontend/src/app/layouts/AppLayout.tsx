'use client';

import {
  Bell,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useAuthSession } from '@/app/providers';
import { ROUTES, getHomeRouteForRole } from '@/app/routes';
import { logoutApi } from '@/features/auth/api/authApi';
import { useTheme } from '@/shared/hooks/useTheme';
import { fr } from '@/shared/i18n/fr';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { FasoHoopsLogo } from '@/shared/ui/FasoHoopsLogo';
import { OfflineBanner } from '@/shared/ui/OfflineBanner';

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, clearSession } = useAuthSession();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Même si le POST /auth/logout échoue, la session locale doit être nettoyée.
    } finally {
      clearSession();
    }
  };

  const homeRoute = user ? getHomeRouteForRole(user.role) : ROUTES.dashboard;

  const roleNav = [
    { to: homeRoute, label: 'Tableau de bord', exact: false },
    { to: ROUTES.profile, label: 'Mon profil' },
    { to: ROUTES.players, label: 'Joueurs' },
    { to: ROUTES.offers, label: 'Recrutement' },
    { to: ROUTES.events, label: 'Événements' },
    ...(user?.role === 'CLUB'
      ? [
          { to: ROUTES.clubTeams, label: 'Équipes' },
          { to: ROUTES.clubOffers, label: 'Offres club' },
        ]
      : []),
    ...(user?.role === 'GUARDIAN' ? [{ to: ROUTES.guardianConsents, label: 'Consentements' }] : []),
    ...(user?.role === 'ADMIN'
      ? [{ to: ROUTES.adminValidations, label: 'Validations FEBBA' }]
      : []),
  ];

  // Deduplicate in case homeRoute already matches one of the role routes
  const uniqueNav = roleNav.filter(
    (item, idx, arr) => arr.findIndex((other) => other.to === item.to) === idx,
  );

  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <div className="flex min-h-screen flex-col bg-surface-light dark:bg-[#0B0F1A]">
      <OfflineBanner />
      <div className="h-1 w-full bg-gradient-to-r from-red-600 via-brand-gold to-emerald-600" />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0D111D]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <FasoHoopsLogo to={homeRoute} />

            <nav
              aria-label="Navigation espace connecté"
              className="hidden items-center gap-1 lg:flex"
            >
              {uniqueNav.map((item) => (
                <Link
                  key={item.to}
                  href={item.to}
                  aria-current={isActive(item.to) ? 'page' : undefined}
                  className={cn(
                    'rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-ui',
                    isActive(item.to)
                      ? 'bg-orange-50 text-brand-orange dark:bg-orange-950/50 dark:text-brand-gold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white',
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-brand-gold" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {user ? (
              <Link href={ROUTES.profile} className="hidden sm:inline-flex">
                <Badge
                  tone="orange"
                  className="cursor-pointer py-1.5 transition-opacity hover:opacity-85"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {fr.roles[user.role]}
                </Badge>
              </Link>
            ) : null}

            <Link href={ROUTES.notifications} aria-label="Notifications">
              <Button
                variant={isActive(ROUTES.notifications) ? 'secondary' : 'ghost'}
                size="sm"
                className="min-h-[44px]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">Alertes</span>
              </Button>
            </Link>

            <Link href={ROUTES.messages} aria-label={fr.nav.messages}>
              <Button
                variant={isActive(ROUTES.messages) ? 'secondary' : 'ghost'}
                size="sm"
                className="min-h-[44px]"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{fr.nav.messages}</span>
              </Button>
            </Link>

            <Button
              variant="outline"
              size="sm"
              className="hidden min-h-[44px] sm:inline-flex"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">{fr.nav.logout}</span>
            </Button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
              }}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-brand-navy dark:border-slate-700 dark:bg-slate-800 dark:text-white lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-elevated dark:border-slate-800 dark:bg-[#0D111D] lg:hidden">
            <nav aria-label="Menu mobile espace connecté" className="grid gap-1.5">
              {uniqueNav.map((item) => (
                <Link
                  key={item.to}
                  href={item.to}
                  onClick={() => {
                    setMobileMenuOpen(false);
                  }}
                  className={cn(
                    'flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold',
                    isActive(item.to)
                      ? 'bg-orange-50 text-brand-orange dark:bg-orange-950/40 dark:text-brand-gold'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={ROUTES.notifications}
                onClick={() => {
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Notifications
              </Link>
              <Link
                href={ROUTES.stats}
                onClick={() => {
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Statistiques nationales
              </Link>
              <Link
                href={ROUTES.subscriptions}
                onClick={() => {
                  setMobileMenuOpen(false);
                }}
                className="flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Abonnements
              </Link>
              <div className="mt-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void handleLogout();
                  }}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {fr.nav.logout}
                </Button>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-10">
        {children}
      </main>

      <footer className="hidden border-t border-slate-200/80 bg-white/80 py-5 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0D111D]/80 dark:text-slate-400 md:block">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
          <span>FasoHoops.BF · Espace membre homologué FEBBA</span>
          <div className="flex items-center gap-4 font-medium">
            <Link href={ROUTES.home} className="hover:text-brand-orange">
              Accueil public
            </Link>
            <Link href={ROUTES.stats} className="hover:text-brand-orange">
              Statistiques
            </Link>
            <Link href={ROUTES.subscriptions} className="hover:text-brand-orange">
              Abonnements
            </Link>
            <Link href={ROUTES.profile} className="hover:text-brand-orange">
              Mon profil
            </Link>
          </div>
        </div>
      </footer>

      <nav
        aria-label="Navigation mobile connecté"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-slate-800 dark:bg-[#0D111D]/95 md:hidden"
      >
        <Link
          href={homeRoute}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActive(homeRoute) ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Espace</span>
        </Link>
        <Link
          href={ROUTES.players}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActive(ROUTES.players) ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.players}</span>
        </Link>
        <Link
          href={ROUTES.offers}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActive(ROUTES.offers) ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <span>Offres</span>
        </Link>
        <Link
          href={ROUTES.messages}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActive(ROUTES.messages) ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.messages}</span>
        </Link>
        <Link
          href={ROUTES.profile}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActive(ROUTES.profile) ? 'text-brand-orange' : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Profil</span>
        </Link>
      </nav>
    </div>
  );
}
