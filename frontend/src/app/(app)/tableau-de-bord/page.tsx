'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Camera,
  FileCheck2,
  Lock,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { clubPlatformApi, messagingApi } from '@/api/platform/platformApi';
import { userProfileApi } from '@/api/profile/profileApi';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { eventsApi } from '@/features/events/api/eventsApi';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { LEVEL_LABELS, POSITION_LABELS } from '@/shared/data/showcaseData';
import { formatDateFr } from '@/shared/lib/formatters';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function PlayerDashboardContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);

  const { data: profile } = useQuery({
    queryKey: ['universal-profile-me'],
    queryFn: () => userProfileApi.getMyProfile(),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['dashboard-player-offers'],
    queryFn: () => clubPlatformApi.listOffers(),
  });

  const { data: myApplications = [] } = useQuery({
    queryKey: ['dashboard-player-applications'],
    queryFn: () => clubPlatformApi.listMyApplications(),
  });

  const { data: events = [] } = useQuery({
    queryKey: ['dashboard-player-events'],
    queryFn: () => eventsApi.list({ isPublic: true }),
  });

  const { data: threads = [] } = useQuery({
    queryKey: ['dashboard-player-threads'],
    queryFn: () => messagingApi.listThreads(),
  });

  const topOffers = offers.slice(0, 3);
  const nextEvent = events[0] ?? null;
  const unreadMessages = threads.reduce((sum, t) => sum + t.unreadCount, 0);
  const portfolioCount = (profile?.achievements.length ?? 0) + (profile?.portfolio.length ?? 0);

  return (
    <div className="space-y-6">
      <h2 className="sr-only">Tableau de bord</h2>

      {/* Welcome Banner */}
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
                alt={user?.fullName ?? 'Avatar joueur'}
                className="h-16 w-16 shrink-0 rounded-2xl border-2 border-brand-orange/60 object-cover shadow-glow"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-2xl font-extrabold text-white shadow-glow">
                {(user?.fullName ?? 'F').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{user ? fr.roles[user.role] : 'Joueur'}</Badge>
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
                Bonjour, {user?.fullName ?? 'Athlète FasoHoops'}
              </h1>
              <p className="text-sm text-slate-300">
                Personnalisez votre portfolio sportif, postulez aux offres des clubs et suivez les
                détections FEBBA en direct.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {capabilities.canMutate ? (
              <Link href={ROUTES.profile}>
                <Button variant="primary">
                  <User className="h-4 w-4" aria-hidden="true" />
                  Mon profil pro
                </Button>
              </Link>
            ) : (
              <Button variant="primary" disabled title="Compte non validé FEBBA">
                <Lock className="h-4 w-4" aria-hidden="true" />
                Édition profil bloquée
              </Button>
            )}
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
        pendingMessage="Votre licence joueur est en cours de vérification FEBBA. Les candidatures aux offres, l'inscription aux détections et la mise en avant recruteurs sont désactivées jusqu'à validation."
        approvedMessage="Votre fiche joueur est visible par les clubs homologués — personnalisez votre photo, vos exploits et votre portfolio vidéo."
      />

      {/* Live KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Candidatures envoyées</span>
            <FileCheck2 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">
            {myApplications.length}
          </p>
          <Link
            href={ROUTES.offers}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Voir mes candidatures →
          </Link>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Offres ouvertes</span>
            <Briefcase className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">{offers.length}</p>
          <Link
            href={ROUTES.offers}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Explorer le recrutement →
          </Link>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Messages non lus</span>
            <MessageSquare className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">
            {unreadMessages}
          </p>
          <Link
            href={ROUTES.messages}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Ouvrir la messagerie →
          </Link>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Exploits &amp; Médias</span>
            <Award className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">
            {portfolioCount}
          </p>
          <Link
            href={ROUTES.profile}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Enrichir mon portfolio →
          </Link>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Offres des clubs publiées
            </h2>
            <Link href={ROUTES.offers}>
              <Button variant="ghost" size="sm">
                Tout voir
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          {topOffers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Aucune offre publiée par les clubs homologués pour le moment. Revenez bientôt ou
              complétez votre portfolio !
            </div>
          ) : (
            <div className="space-y-3">
              {topOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/70 dark:bg-[#0D111D]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                        {offer.title}
                      </h3>
                      <Badge tone="orange">{LEVEL_LABELS[offer.level]}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {offer.clubName ?? 'Club homologué'} · {offer.city ?? 'Burkina Faso'} ·{' '}
                      {POSITION_LABELS[offer.position]}
                    </p>
                  </div>

                  {capabilities.canMutate ? (
                    <Link href={ROUTES.offers}>
                      <Button variant="primary" size="sm">
                        Postuler
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      Candidature bloquée
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge tone="gold">Prochaine détection</Badge>
              <Calendar className="h-4 w-4 text-brand-orange" aria-hidden="true" />
            </div>
            {nextEvent ? (
              <>
                <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                  {nextEvent.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {formatDateFr(nextEvent.startAt)} · {nextEvent.location}, {nextEvent.city}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                  Calendrier des détections FEBBA
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Aucun événement publié actuellement. Consultez l&apos;agenda dès les prochaines
                  annonces.
                </p>
              </>
            )}
            {capabilities.canMutate ? (
              <Link href={ROUTES.events} className="block pt-1">
                <Button variant="primary" size="sm" className="w-full">
                  Réserver ma place
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" className="w-full" disabled>
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Réservation désactivée (validation requise)
              </Button>
            )}
          </Card>

          <Card className="space-y-3">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Raccourcis plateforme
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <Link href={ROUTES.players}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Users className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Annuaire
                </Button>
              </Link>
              <Link href={ROUTES.stats}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <TrendingUp className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Stats réelles
                </Button>
              </Link>
              <Link href={ROUTES.profile}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Camera className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Portfolio
                </Button>
              </Link>
              <Link href={ROUTES.events}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Calendar className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Événements
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DashboardRoute() {
  return (
    <RequireRole allowedRoles={['PLAYER']}>
      <PlayerDashboardContent />
    </RequireRole>
  );
}
