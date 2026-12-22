'use client';

import {
  BarChart3,
  Briefcase,
  Calendar,
  CreditCard,
  Home,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useOptionalAuthSession } from '@/app/providers';
import { getHomeRouteForRole, ROUTES } from '@/app/routes';
import { useTheme } from '@/shared/hooks/useTheme';
import { fr } from '@/shared/i18n/fr';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { FasoHoopsLogo } from '@/shared/ui/FasoHoopsLogo';
import { OfflineBanner } from '@/shared/ui/OfflineBanner';

const navLinks = [
  { to: ROUTES.home, label: 'Accueil', exact: true },
  { to: ROUTES.players, label: 'Joueurs' },
  { to: ROUTES.offers, label: 'Recrutement' },
  { to: ROUTES.events, label: 'Événements' },
  { to: ROUTES.stats, label: 'Statistiques' },
  { to: ROUTES.subscriptions, label: 'Abonnements' },
];

type LegalTopic = 'mentions' | 'confidentialite' | 'mineurs' | null;

const legalContent: Record<
  Exclude<LegalTopic, null>,
  { title: string; summary: string; points: string[] }
> = {
  mentions: {
    title: 'Mentions légales — FasoHoops.BF',
    summary:
      'Plateforme nationale officielle de détection, de structuration et de recrutement du basketball burkinabè en partenariat avec la FEBBA.',
    points: [
      'Éditeur : FasoHoops.BF — Ouagadougou, Burkina Faso.',
      'Partenaire institutionnel : Fédération Burkinabè de Basketball (FEBBA).',
      'Contact technique et fédéral : direction@fasohoops.bf',
    ],
  },
  confidentialite: {
    title: 'Politique de confidentialité & Données',
    summary:
      'Toutes les données sportives et d’identité sont traitées avec minimisation stricte et chiffrement de transport.',
    points: [
      'Aucune donnée sensible ou privée n’est mise en cache par le navigateur hors session active.',
      'Les métadonnées EXIF des médias téléversés sont nettoyées côté serveur.',
      'Les utilisateurs peuvent demander la rectification ou la suppression de leur fiche depuis leur espace.',
    ],
  },
  mineurs: {
    title: 'Protection des joueurs mineurs',
    summary: 'La sécurité des jeunes talents U16/U18 est une priorité absolue sur FasoHoops.BF.',
    points: [
      'Les coordonnées personnelles des mineurs sont masquées par défaut aux visiteurs et recruteurs.',
      'Un tuteur légal doit valider le consentement parental via un lien sécurisé à usage unique.',
      'Chaque accès à un dossier mineur est journalisé et contrôlé par l’API FEBBA.',
    ],
  },
};

export function PublicLayout({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const session = useOptionalAuthSession();
  const user = session?.user ?? null;
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalTopic>(null);

  const isActiveRoute = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);

  return (
    <div className="flex min-h-screen flex-col bg-surface-light text-brand-navy dark:bg-[#0B0F1A] dark:text-slate-100">
      <OfflineBanner />

      <div className="h-1 w-full bg-gradient-to-r from-red-600 via-brand-gold to-emerald-600" />

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md transition-shadow dark:border-slate-800/80 dark:bg-[#0D111D]/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <FasoHoopsLogo />

          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => {
              const active = isActiveRoute(item.to, item.exact);
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-ui',
                    active
                      ? 'bg-orange-50 text-brand-orange dark:bg-orange-950/50 dark:text-brand-gold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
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
              <div className="hidden items-center gap-2 sm:flex">
                <Link href={ROUTES.profile}>
                  <Button variant="ghost" size="sm">
                    Mon profil
                  </Button>
                </Link>
                <Link href={getHomeRouteForRole(user.role)}>
                  <Button variant="primary" className="rounded-pill px-5">
                    Mon espace
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href={ROUTES.login}>
                  <Button variant="ghost">{fr.nav.login}</Button>
                </Link>
                <Link href={ROUTES.register}>
                  <Button variant="primary" className="rounded-pill px-5">
                    S&apos;inscrire
                  </Button>
                </Link>
              </div>
            )}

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
            <nav aria-label="Menu mobile complet" className="grid gap-1.5">
              {navLinks.map((item) => {
                const active = isActiveRoute(item.to, item.exact);
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    onClick={() => {
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      'flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold',
                      active
                        ? 'bg-orange-50 text-brand-orange dark:bg-orange-950/40 dark:text-brand-gold'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                {user ? (
                  <>
                    <Link
                      href={ROUTES.profile}
                      onClick={() => {
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Button variant="outline" className="w-full">
                        Mon profil
                      </Button>
                    </Link>
                    <Link
                      href={getHomeRouteForRole(user.role)}
                      onClick={() => {
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Button variant="primary" className="w-full">
                        Mon espace
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href={ROUTES.login}
                      onClick={() => {
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Button variant="outline" className="w-full">
                        {fr.nav.login}
                      </Button>
                    </Link>
                    <Link
                      href={ROUTES.register}
                      onClick={() => {
                        setMobileMenuOpen(false);
                      }}
                    >
                      <Button variant="primary" className="w-full">
                        S&apos;inscrire
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main className="flex-1 pb-24 md:pb-12">{children}</main>

      <footer className="hidden border-t border-slate-200 bg-white pt-12 pb-8 text-slate-600 dark:border-slate-800 dark:bg-[#0D111D] dark:text-slate-400 md:block">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <FasoHoopsLogo />
            <p className="text-xs leading-relaxed">
              La plateforme nationale de détection et de recrutement de basketball du Burkina Faso,
              en partenariat officiel avec la{' '}
              <strong className="text-brand-navy dark:text-white">FEBBA</strong>.
            </p>
            <div className="flex h-1.5 w-14 overflow-hidden rounded-full">
              <span className="w-1/3 bg-red-600" />
              <span className="w-1/3 bg-brand-gold" />
              <span className="w-1/3 bg-emerald-600" />
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Plateforme
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <Link href={ROUTES.players} className="transition-colors hover:text-brand-orange">
                  Explorer les joueurs
                </Link>
              </li>
              <li>
                <Link href={ROUTES.offers} className="transition-colors hover:text-brand-orange">
                  Offres de recrutement
                </Link>
              </li>
              <li>
                <Link href={ROUTES.events} className="transition-colors hover:text-brand-orange">
                  Calendrier &amp; Détections
                </Link>
              </li>
              <li>
                <Link href={ROUTES.stats} className="transition-colors hover:text-brand-orange">
                  Statistiques nationales
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.subscriptions}
                  className="transition-colors hover:text-brand-orange"
                >
                  Abonnements &amp; Tarifs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Espaces membres
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <Link href={ROUTES.register} className="transition-colors hover:text-brand-orange">
                  Créer un compte
                </Link>
              </li>
              <li>
                <Link href={ROUTES.login} className="transition-colors hover:text-brand-orange">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link href={ROUTES.profile} className="transition-colors hover:text-brand-orange">
                  Profil joueur pro
                </Link>
              </li>
              <li>
                <Link href={ROUTES.dashboard} className="transition-colors hover:text-brand-orange">
                  Tableau de bord
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.consentAccept}
                  className="transition-colors hover:text-brand-orange"
                >
                  Validation consentement tuteur
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Conformité &amp; Sécurité
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setLegalModal('mentions');
                  }}
                  className="text-left transition-colors hover:text-brand-orange"
                >
                  Mentions légales
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setLegalModal('confidentialite');
                  }}
                  className="text-left transition-colors hover:text-brand-orange"
                >
                  Politique de confidentialité
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setLegalModal('mineurs');
                  }}
                  className="text-left transition-colors hover:text-brand-orange"
                >
                  Protection des joueurs mineurs
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 px-6 pt-5 text-xs dark:border-slate-800">
          <span>© 2026 FasoHoops.BF — Tous droits réservés. Partenaire officiel de la FEBBA.</span>
          <span className="flex items-center gap-1.5 font-medium">
            Fait avec passion pour le basketball
            <span className="inline-block h-2 w-2 rounded-full bg-red-600" />
            <span className="inline-block h-2 w-2 rounded-full bg-brand-gold" />
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-600" />
            au Burkina Faso
          </span>
        </div>
      </footer>

      <nav
        aria-label="Navigation mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0D111D]/95 md:hidden"
      >
        <Link
          href={ROUTES.home}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActiveRoute(ROUTES.home, true)
              ? 'text-brand-orange'
              : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Accueil</span>
        </Link>
        <Link
          href={ROUTES.players}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActiveRoute(ROUTES.players)
              ? 'text-brand-orange'
              : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>{fr.nav.players}</span>
        </Link>
        <Link
          href={ROUTES.offers}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActiveRoute(ROUTES.offers)
              ? 'text-brand-orange'
              : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Briefcase className="h-4 w-4" aria-hidden="true" />
          <span>Offres</span>
        </Link>
        <Link
          href={ROUTES.events}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActiveRoute(ROUTES.events)
              ? 'text-brand-orange'
              : 'text-slate-600 dark:text-slate-300',
          )}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Événements</span>
        </Link>
        <Link
          href={user ? ROUTES.profile : ROUTES.stats}
          className={cn(
            'flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold',
            isActiveRoute(user ? ROUTES.profile : ROUTES.stats)
              ? 'text-brand-orange'
              : 'text-slate-600 dark:text-slate-300',
          )}
        >
          {user ? (
            <>
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              <span>Profil</span>
            </>
          ) : (
            <>
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              <span>Stats</span>
            </>
          )}
        </Link>
      </nav>

      {legalModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated dark:border-slate-700 dark:bg-surface-cardDark">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-orange-50 p-2 text-brand-orange dark:bg-orange-950/60">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2
                  id="legal-modal-title"
                  className="text-lg font-bold text-brand-navy dark:text-white"
                >
                  {legalContent[legalModal].title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer la fenêtre"
                onClick={() => {
                  setLegalModal(null);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {legalContent[legalModal].summary}
            </p>
            <ul className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-700 dark:bg-[#0D111D] dark:text-slate-300">
              {legalContent[legalModal].points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex justify-end">
              <Button
                variant="primary"
                onClick={() => {
                  setLegalModal(null);
                }}
              >
                Compris
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
