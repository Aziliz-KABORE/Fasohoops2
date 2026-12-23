'use client';

import {
  ArrowRight,
  Briefcase,
  Calendar,
  CreditCard,
  Eye,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { BASKETBALL_EVENTS, RECRUITMENT_OFFERS } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function DashboardRoute() {
  const { user } = useAuthSession();
  const topOffers = RECRUITMENT_OFFERS.slice(0, 2);
  const nextEvent = BASKETBALL_EVENTS[0];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">{user ? fr.roles[user.role] : 'Membre'}</Badge>
              <Badge
                tone={
                  user?.validationStatus === 'APPROVED' ||
                  user?.validationStatus === 'NOT_APPLICABLE'
                    ? 'success'
                    : 'gold'
                }
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {user ? fr.statuses[user.validationStatus] : fr.statuses.APPROVED}
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
              Bonjour, {user?.fullName ?? 'Athlète FasoHoops'}
            </h1>
            <p className="text-sm text-slate-300">
              Suivez l&apos;activité de votre profil, les offres des clubs homologués et les
              prochaines détections FEBBA.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href={ROUTES.profile}>
              <Button variant="primary">
                <User className="h-4 w-4" aria-hidden="true" />
                Mon profil pro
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

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Vues recruteurs (30j)</span>
            <Eye className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">48</p>
          <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            +18% cette semaine
          </span>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Offres compatibles</span>
            <Briefcase className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">
            {RECRUITMENT_OFFERS.length}
          </p>
          <Link
            href={ROUTES.offers}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Voir les offres →
          </Link>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Messages non lus</span>
            <MessageSquare className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">2</p>
          <Link
            href={ROUTES.messages}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Ouvrir la boîte →
          </Link>
        </Card>

        <Card interactive className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Détections à venir</span>
            <Calendar className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="text-2xl font-extrabold text-brand-navy dark:text-white">3</p>
          <Link
            href={ROUTES.events}
            className="text-[11px] font-bold text-brand-orange hover:underline"
          >
            Calendrier FEBBA →
          </Link>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Offres recommandées pour vous
            </h2>
            <Link href={ROUTES.offers}>
              <Button variant="ghost" size="sm">
                Tout voir
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {topOffers.map((offer) => (
              <Link
                key={offer.id}
                href={ROUTES.offers}
                className="block rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition-colors hover:border-brand-orange/60 dark:border-slate-700/70 dark:bg-[#0D111D]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                    {offer.title}
                  </h3>
                  <Badge tone="orange">{offer.contractType}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {offer.clubName} · {offer.city} · Clôture {offer.deadline}
                </p>
              </Link>
            ))}
          </div>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          {nextEvent ? (
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="gold">Prochaine détection</Badge>
                <Calendar className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                {nextEvent.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {nextEvent.dateLabel} · {nextEvent.venue}, {nextEvent.city}
              </p>
              <Link href={ROUTES.events} className="block pt-1">
                <Button variant="primary" size="sm" className="w-full">
                  Réserver ma place
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </Card>
          ) : null}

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
                  Stats LNBB
                </Button>
              </Link>
              <Link href={ROUTES.subscriptions}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <CreditCard className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Abonnements
                </Button>
              </Link>
              <Link href={ROUTES.profile}>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <User className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  Éditer profil
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
