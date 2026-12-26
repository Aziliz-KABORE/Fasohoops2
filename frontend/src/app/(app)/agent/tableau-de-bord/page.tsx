'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  FileCheck2,
  Lock,
  MessageSquare,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { clubPlatformApi } from '@/api/platform/platformApi';
import { userProfileApi } from '@/api/profile/profileApi';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { fetchPlayers } from '@/features/players/api/playersApi';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { POSITION_LABELS } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function AgentDashboardContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);

  const { data: profile } = useQuery({
    queryKey: ['universal-profile-me'],
    queryFn: () => userProfileApi.getMyProfile(),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['agent-offers-list'],
    queryFn: () => clubPlatformApi.listOffers(),
  });

  const { data: playersPage } = useQuery({
    queryKey: ['agent-directory-players'],
    queryFn: () => fetchPlayers({ page: 0, size: 4 }),
  });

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
                alt={user?.fullName ?? 'Avatar agent'}
                className="h-16 w-16 shrink-0 rounded-2xl border-2 border-brand-orange/60 object-cover shadow-glow"
              />
            ) : null}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{fr.roles.AGENT}</Badge>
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
                Espace Agent — {user?.fullName ?? 'Agent FasoHoops'}
              </h1>
              <p className="text-sm text-slate-300">
                {profile?.agencyName
                  ? `${profile.agencyName}${profile.licenseNumber ? ` · Licence ${profile.licenseNumber}` : ''}`
                  : 'Suivi des talents, opportunités clubs et échanges officiels.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {capabilities.canPublishOffers ? (
              <Link href={ROUTES.offers}>
                <Button variant="primary">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Soumettre un joueur
                </Button>
              </Link>
            ) : (
              <Button variant="primary" disabled>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Soumissions bloquées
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
                Messagerie clubs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <AccountStatusBanner
        user={user}
        pendingMessage="Votre agrément d’agent FEBBA est en cours d’examen. Les propositions de joueurs, la publication de mandats et l’accès aux dossiers mineurs sont désactivés."
        approvedMessage="Agrément d’agent actif : vous pouvez proposer vos athlètes majeurs aux clubs homologués."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Mandat FEBBA
          </span>
          <p className="text-xl font-extrabold text-brand-navy dark:text-white">
            {capabilities.isApproved
              ? profile?.licenseNumber
                ? `Agréé (${profile.licenseNumber})`
                : 'Agréé FEBBA'
              : 'Non actif'}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Joueurs disponibles
          </span>
          <p className="text-xl font-extrabold text-brand-orange">{players.length}</p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Dossiers mineurs
          </span>
          <p className="text-xl font-extrabold text-brand-navy dark:text-white">
            {capabilities.canAccessMinors ? 'Via tuteur uniquement' : 'Bloqué'}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Talents visibles sur la plateforme
            </h2>
            <Link href={ROUTES.players}>
              <Button variant="ghost" size="sm">
                Annuaire complet
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          {players.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Aucun profil joueur public n&apos;est encore référencé.
            </div>
          ) : (
            <div className="space-y-3">
              {players.map((athlete) => (
                <div
                  key={athlete.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
                >
                  <div>
                    <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                      {athlete.displayName ?? athlete.fullName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {athlete.position ? POSITION_LABELS[athlete.position] : 'Poste à préciser'} ·{' '}
                      {athlete.city ?? 'Burkina Faso'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={ROUTES.playerDetail(athlete.id)}>
                      <Button variant="outline" size="sm">
                        Fiche
                      </Button>
                    </Link>
                    <Button variant="primary" size="sm" disabled={!capabilities.canMutate}>
                      <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {capabilities.canMutate ? 'Proposer' : 'Bloqué'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Opportunités clubs ouvertes ({offers.length})
          </h2>
          {offers.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucune offre club active pour le moment.
            </p>
          ) : (
            <div className="space-y-2.5">
              {offers.slice(0, 3).map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-[#0D111D]"
                >
                  <p className="text-sm font-bold text-brand-navy dark:text-white">{offer.title}</p>
                  <p className="text-xs text-slate-500">
                    {offer.clubName} · {offer.city}
                  </p>
                </div>
              ))}
            </div>
          )}
          <Link href={ROUTES.offers} className="block">
            <Button variant="outline" size="sm" className="w-full">
              <Users className="h-4 w-4" aria-hidden="true" />
              Consulter toutes les offres
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}

export default function AgentDashboardRoute() {
  return (
    <RequireRole allowedRoles={['AGENT']}>
      <AgentDashboardContent />
    </RequireRole>
  );
}
