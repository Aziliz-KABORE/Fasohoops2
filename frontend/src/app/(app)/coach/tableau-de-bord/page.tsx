'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  ClipboardList,
  Lock,
  MessageSquare,
  ShieldCheck,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { statsApi } from '@/api/platform/platformApi';
import { userProfileApi } from '@/api/profile/profileApi';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { eventsApi } from '@/features/events/api/eventsApi';
import { fetchPlayers } from '@/features/players/api/playersApi';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { POSITION_LABELS } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { formatDateFr } from '@/shared/lib/formatters';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function CoachDashboardContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);

  const { data: profile } = useQuery({
    queryKey: ['universal-profile-me'],
    queryFn: () => userProfileApi.getMyProfile(),
  });

  const { data: stats } = useQuery({
    queryKey: ['coach-platform-stats'],
    queryFn: () => statsApi.getOverview(),
  });

  const { data: playersPage } = useQuery({
    queryKey: ['coach-directory-players'],
    queryFn: () => fetchPlayers({ page: 0, size: 4 }),
  });

  const { data: events = [] } = useQuery({
    queryKey: ['coach-events-list'],
    queryFn: () => eventsApi.list({ isPublic: true }),
  });

  const nextEvent = events[0] ?? null;
  const players = playersPage?.content ?? [];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={user?.fullName ?? 'Avatar entraîneur'}
                className="h-16 w-16 shrink-0 rounded-2xl border-2 border-brand-orange/60 object-cover shadow-glow"
              />
            ) : null}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{fr.roles.COACH}</Badge>
                <Badge
                  tone={
                    capabilities.isApproved
                      ? 'success'
                      : capabilities.isRejected
                        ? 'danger'
                        : 'gold'
                  }
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {user ? fr.statuses[user.validationStatus] : fr.statuses.PENDING}
                </Badge>
              </div>
              <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
                Espace Entraîneur — {user?.fullName ?? 'Coach FasoHoops'}
              </h1>
              <p className="text-sm text-slate-300">
                {profile?.certificationLevel
                  ? `${profile.certificationLevel}${profile.specialty ? ` · ${profile.specialty}` : ''}`
                  : 'Repérage de talents, suivi des détections et portfolio d’encadrement.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {capabilities.canMutate ? (
              <Link href={ROUTES.events}>
                <Button variant="primary">
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Détections &amp; Séances
                </Button>
              </Link>
            ) : (
              <Button variant="primary" disabled>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Actions désactivées
              </Button>
            )}
            <Link href={ROUTES.profile}>
              <Button
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Mon profil
              </Button>
            </Link>
            <Link href={ROUTES.messages}>
              <Button
                variant="outline"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Messagerie
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <AccountStatusBanner
        user={user}
        pendingMessage="Votre diplôme d’entraîneur est en attente d’homologation FEBBA. La création de séances, la publication d’essais et l’accès aux dossiers mineurs U16/U18 sont désactivés."
        approvedMessage="Licence entraîneur vérifiée : vous pouvez encadrer des détections et évaluer les profils."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Qualification FIBA / FEBBA
          </span>
          <p className="text-xl font-extrabold text-brand-navy dark:text-white">
            {profile?.certificationLevel ??
              (capabilities.isApproved ? 'Homologué FEBBA' : 'En vérification')}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Talents visibles en base
          </span>
          <p className="text-xl font-extrabold text-brand-orange">
            {stats ? stats.visiblePlayers : players.length}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Suivi U18 / Mineurs
          </span>
          <p className="text-xl font-extrabold text-brand-navy dark:text-white">
            {capabilities.canAccessMinors ? 'Autorisé sous tutelle' : 'Bloqué'}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Joueurs récents de l&apos;annuaire
            </h2>
            <Link href={ROUTES.players}>
              <Button variant="ghost" size="sm">
                Annuaire joueurs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          {players.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Aucun joueur public disponible dans l&apos;annuaire pour le moment.
            </div>
          ) : (
            <div className="space-y-3">
              {players.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
                >
                  <div>
                    <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                      {p.displayName ?? p.fullName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {p.position ? POSITION_LABELS[p.position] : 'Poste à préciser'} ·{' '}
                      {p.city ?? 'Burkina Faso'}
                    </p>
                  </div>
                  <Link href={ROUTES.playerDetail(p.id)}>
                    <Button variant="outline" size="sm">
                      Voir la fiche
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <Badge tone="gold">Événements &amp; Détections</Badge>
            <Trophy className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          {nextEvent ? (
            <>
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                {nextEvent.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <Calendar
                  className="mr-1 inline h-3.5 w-3.5 text-brand-orange"
                  aria-hidden="true"
                />
                {formatDateFr(nextEvent.startAt)} · {nextEvent.city}
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucun événement public planifié actuellement.
            </p>
          )}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button variant="primary" size="sm" disabled={!capabilities.canPublishOffers}>
              {capabilities.canPublishOffers
                ? 'Publier un appel à détection'
                : 'Publication bloquée'}
            </Button>
            <Link href={ROUTES.events}>
              <Button variant="outline" size="sm">
                <Users className="h-4 w-4" aria-hidden="true" />
                Voir le calendrier
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function CoachDashboardRoute() {
  return (
    <RequireRole allowedRoles={['COACH']}>
      <CoachDashboardContent />
    </RequireRole>
  );
}
