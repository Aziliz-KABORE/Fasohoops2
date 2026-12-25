'use client';

import {
  ArrowRight,
  Briefcase,
  FileCheck2,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { RECRUITMENT_OFFERS } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const representedAthletes = [
  {
    id: 'plr-1',
    name: 'Koné Traoré',
    club: 'AS Douanes',
    status: 'Mandat actif 2026-2027',
    minor: false,
  },
  {
    id: 'plr-3',
    name: 'Salif Kaboré',
    club: 'Étoile Filante',
    status: 'Négociation LNBB',
    minor: false,
  },
];

function AgentDashboardContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">{fr.roles.AGENT}</Badge>
              <Badge
                tone={
                  capabilities.isApproved ? 'success' : capabilities.isRejected ? 'danger' : 'gold'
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
              Gestion du portefeuille joueurs, mandats FEBBA et placements auprès des clubs.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" disabled={!capabilities.canPublishOffers}>
              {capabilities.canPublishOffers ? (
                <>
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Soumettre un joueur
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Soumissions bloquées
                </>
              )}
            </Button>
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
            {capabilities.isApproved ? 'Agréé 2026-2027' : 'Non actif'}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Joueurs représentés
          </span>
          <p className="text-xl font-extrabold text-brand-orange">
            {capabilities.isApproved ? representedAthletes.length : 0}
          </p>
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
              Portefeuille d&apos;athlètes
            </h2>
            <Link href={ROUTES.players}>
              <Button variant="ghost" size="sm">
                Annuaire complet
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {representedAthletes.map((athlete) => (
              <div
                key={athlete.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
              >
                <div>
                  <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                    {athlete.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {athlete.club} · {athlete.status}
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
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Opportunités clubs ouvertes
          </h2>
          <div className="space-y-2.5">
            {RECRUITMENT_OFFERS.slice(0, 2).map((offer) => (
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
