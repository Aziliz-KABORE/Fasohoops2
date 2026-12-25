'use client';

import {
  ArrowRight,
  Calendar,
  ClipboardList,
  Lock,
  MessageSquare,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { BASKETBALL_EVENTS } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const tacticalModules = [
  {
    id: 'ses-1',
    title: 'Travail Pick & Roll + Spacing',
    squad: 'Senior Élite',
    date: 'Mardi 17h30 · Palais des Sports',
  },
  {
    id: 'ses-2',
    title: 'Évaluation tir extérieur & transition',
    squad: 'Sélection Régionale',
    date: 'Samedi 09h00 · Ouaga 2000',
  },
];

function CoachDashboardContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);
  const clinicEvent = BASKETBALL_EVENTS[2] ?? BASKETBALL_EVENTS[0];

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
              <Badge tone="orange">{fr.roles.COACH}</Badge>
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
              Espace Entraîneur — {user?.fullName ?? 'Coach FasoHoops'}
            </h1>
            <p className="text-sm text-slate-300">
              Planification des séances, suivi technique des joueurs et clinics fédéraux FEBBA.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="primary" disabled={!capabilities.canMutate}>
              {capabilities.canMutate ? (
                <>
                  <ClipboardList className="h-4 w-4" aria-hidden="true" />
                  Planifier une séance
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Actions désactivées
                </>
              )}
            </Button>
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
            {capabilities.isApproved ? 'Niveau 2 Homologué' : 'En vérification'}
          </p>
        </Card>
        <Card className="space-y-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Séances planifiées
          </span>
          <p className="text-xl font-extrabold text-brand-orange">
            {capabilities.isApproved ? '6 cette semaine' : '0 (lecture seule)'}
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
              Programme tactique &amp; détections
            </h2>
            <Link href={ROUTES.players}>
              <Button variant="ghost" size="sm">
                Annuaire joueurs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {tacticalModules.map((mod) => (
              <div
                key={mod.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
              >
                <div>
                  <h3 className="text-sm font-bold text-brand-navy dark:text-white">{mod.title}</h3>
                  <p className="text-xs text-slate-500">
                    {mod.squad} · {mod.date}
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled={!capabilities.canMutate}>
                  {capabilities.canMutate ? 'Ouvrir la feuille' : 'Verrouillé'}
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <Badge tone="gold">Clinic &amp; Formation</Badge>
            <Trophy className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          {clinicEvent ? (
            <>
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                {clinicEvent.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <Calendar
                  className="mr-1 inline h-3.5 w-3.5 text-brand-orange"
                  aria-hidden="true"
                />
                {clinicEvent.dateLabel} · {clinicEvent.city}
              </p>
            </>
          ) : null}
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
