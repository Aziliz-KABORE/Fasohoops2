import { lazy, Suspense } from 'react';
import { ArrowRight, ShieldCheck, Trophy, Users } from 'lucide-react';
import { createBrowserRouter, Link } from 'react-router-dom';
import type { UserRole } from '@/api/contract';
import { RequireAuth } from './guards/RequireAuth';
import { RequireRole } from './guards/RequireRole';
import { RequireValidatedClub } from './guards/RequireValidatedClub';
import { AppLayout } from './layouts/AppLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { ROUTES } from './routes';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Skeleton } from '@/shared/ui/Skeleton';

const PlayersDirectoryPage = lazy(() => import('@/features/players/pages/PlayersDirectoryPage'));
const PlayerDetailPage = lazy(() => import('@/features/players/pages/PlayerDetailPage'));
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const ForbiddenPage = lazy(() => import('@/features/auth/pages/ForbiddenPage'));
const ClubDashboardPage = lazy(() => import('@/features/clubs/pages/ClubDashboardPage'));
const ConsentAcceptPage = lazy(() => import('@/features/guardian/pages/ConsentAcceptPage'));

const ALL_ROLES: readonly UserRole[] = ['PLAYER', 'COACH', 'GUARDIAN', 'CLUB', 'AGENT', 'ADMIN'];

function SportHomePlaceholder() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <section className="relative overflow-hidden rounded-2xl bg-brand-navy px-6 py-12 text-white shadow-elevated sm:px-12 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <Badge tone="gold">{fr.app.federation}</Badge>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
            Révélez les talents du basketball burkinabè.
          </h1>
          <p className="text-base text-slate-200 sm:text-lg">
            Annuaire officiel des joueurs, recrutement certifié par les clubs et suivi fédéral pensé
            pour les réalités du terrain.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to={ROUTES.players}>
              <Button size="lg" variant="primary">
                Explorer les joueurs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to={ROUTES.register}>
              <Button
                size="lg"
                variant="outline"
                className="border-slate-500 text-white hover:bg-slate-800"
              >
                Créer un compte
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <Users className="h-6 w-6 text-brand-orange" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Détection nationale
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Ouagadougou, Bobo-Dioulasso, Koudougou : chaque talent gagne en visibilité.
          </p>
        </Card>
        <Card>
          <ShieldCheck className="h-6 w-6 text-brand-gold" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Protection des mineurs
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Consentement parental vérifié et coordonnées masquées par défaut.
          </p>
        </Card>
        <Card>
          <Trophy className="h-6 w-6 text-brand-orange" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Validation FEBBA
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Clubs, entraîneurs et agents homologués pour un recrutement fiable.
          </p>
        </Card>
      </section>
    </div>
  );
}

function SectionPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Card>
        <h1 className="font-serif text-3xl text-brand-navy dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Module prêt à être branché aux Étapes 4 et 5.
        </p>
      </Card>
    </div>
  );
}

export function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-8">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: ROUTES.home, element: <SportHomePlaceholder /> },
      {
        path: ROUTES.players,
        element: (
          <Suspense fallback={<PageFallback />}>
            <PlayersDirectoryPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.playerDetailPath,
        element: (
          <Suspense fallback={<PageFallback />}>
            <PlayerDetailPage />
          </Suspense>
        ),
      },
      { path: ROUTES.offers, element: <SectionPlaceholder title="Offres de recrutement" /> },
      { path: ROUTES.events, element: <SectionPlaceholder title="Événements & détections" /> },
      { path: ROUTES.stats, element: <SectionPlaceholder title="Statistiques nationales" /> },
      {
        path: ROUTES.login,
        element: (
          <Suspense fallback={<PageFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.register,
        element: (
          <Suspense fallback={<PageFallback />}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.consentAccept,
        element: (
          <Suspense fallback={<PageFallback />}>
            <ConsentAcceptPage />
          </Suspense>
        ),
      },
      {
        path: ROUTES.forbidden,
        element: (
          <Suspense fallback={<PageFallback />}>
            <ForbiddenPage />
          </Suspense>
        ),
      },
      { path: '*', element: <SectionPlaceholder title="Page introuvable (404)" /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <RequireRole allowedRoles={ALL_ROLES} />,
        children: [
          {
            element: (
              <Suspense fallback={<PageFallback />}>
                <AppLayout />
              </Suspense>
            ),
            children: [
              { path: ROUTES.dashboard, element: <SectionPlaceholder title="Tableau de bord" /> },
              {
                path: ROUTES.clubDashboard,
                element: (
                  <RequireRole allowedRoles={['CLUB'] as readonly UserRole[]}>
                    <RequireValidatedClub>
                      <Suspense fallback={<PageFallback />}>
                        <ClubDashboardPage />
                      </Suspense>
                    </RequireValidatedClub>
                  </RequireRole>
                ),
              },
              { path: ROUTES.profile, element: <SectionPlaceholder title="Mon profil" /> },
              { path: ROUTES.messages, element: <SectionPlaceholder title="Messagerie" /> },
              {
                path: ROUTES.adminValidations,
                element: (
                  <RequireRole allowedRoles={['ADMIN'] as readonly UserRole[]}>
                    <SectionPlaceholder title="Validations FEBBA" />
                  </RequireRole>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
]);
