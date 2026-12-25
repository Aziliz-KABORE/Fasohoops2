'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { type PlayerLevel, type PlayerPosition } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { statsApi } from '@/api/platform/platformApi';
import { ROUTES } from '@/app/routes';
import { LEVEL_LABELS, POSITION_LABELS } from '@/shared/data/showcaseData';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton } from '@/shared/ui/Skeleton';

export default function StatisticsPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['platform-stats-overview'],
    queryFn: () => statsApi.getOverview(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-28 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-4">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ErrorState
          message={error ? mapToAppError(error).message : 'Impossible de charger les statistiques.'}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const maxPositionCount = Math.max(1, ...data.byPosition.map((item) => item.count));
  const maxLevelCount = Math.max(1, ...data.byLevel.map((item) => item.count));

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="orange">Observatoire Statistique Temps Réel</Badge>
            <Badge tone="success">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Mis à jour automatiquement ({new Date(data.generatedAt).toLocaleTimeString('fr-FR')})
            </Badge>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Statistiques nationales du basketball
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Indicateurs calculés directement depuis la base de données fédérale (comptes validés,
            profils actifs, offres, événements et répartition territoriale).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            loading={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Actualiser
          </Button>
          <Link href={ROUTES.players}>
            <Button variant="primary">
              Explorer les fiches joueurs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Joueurs inscrits</span>
            <Users className="h-4 w-4 text-brand-orange" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-brand-navy dark:text-white">
            {data.totalPlayers}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {data.visiblePlayers} profils publics visibles
          </p>
        </Card>

        <Card className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Clubs homologués</span>
            <Building2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-brand-navy dark:text-white">
            {data.approvedClubs}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {data.approvedCoaches} coachs · {data.approvedAgents} agents validés
          </p>
        </Card>

        <Card className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Recrutement &amp; Événements</span>
            <BarChart3 className="h-4 w-4 text-brand-gold" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-brand-navy dark:text-white">
            {data.activeOffers + data.upcomingEvents}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {data.activeOffers} offres · {data.upcomingEvents} événements à venir
          </p>
        </Card>

        <Card className="space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Protection &amp; Participation</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="text-3xl font-extrabold text-brand-navy dark:text-white">
            {data.activeConsents}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Consentements actifs · {data.totalRegistrations} inscriptions événements
          </p>
        </Card>
      </div>

      {/* Breakdown by Position & Level */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Répartition réelle par poste
            </h2>
            <Badge tone="orange">Live DB</Badge>
          </div>
          {data.byPosition.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucun poste renseigné sur les profils joueurs pour le moment.
            </p>
          ) : (
            <div className="space-y-3">
              {data.byPosition.map((item) => {
                const label =
                  item.key in POSITION_LABELS
                    ? POSITION_LABELS[item.key as PlayerPosition]
                    : item.key;
                const pct = Math.round((item.count * 100) / maxPositionCount);
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-brand-navy dark:text-white">{label}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.count} joueur(s)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-brand-orange transition-all duration-500"
                        style={{ width: `${String(pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Répartition par niveau sportif
            </h2>
            <Badge tone="gold">Live DB</Badge>
          </div>
          {data.byLevel.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucun niveau déclaré sur les profils joueurs pour le moment.
            </p>
          ) : (
            <div className="space-y-3">
              {data.byLevel.map((item) => {
                const label =
                  item.key in LEVEL_LABELS ? LEVEL_LABELS[item.key as PlayerLevel] : item.key;
                const pct = Math.round((item.count * 100) / maxLevelCount);
                return (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-brand-navy dark:text-white">{label}</span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.count} joueur(s)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${String(pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Active Clubs + City Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Activité des clubs homologués FEBBA
              </h2>
            </div>
            <Badge tone="neutral">{data.approvedClubs} homologués</Badge>
          </div>
          {data.topActiveClubs.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucun club homologué enregistré pour l&apos;instant.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-700">
                    <th className="py-2.5 pr-3">#</th>
                    <th className="py-2.5 pr-3">Club</th>
                    <th className="py-2.5 px-2 text-center">Offres</th>
                    <th className="py-2.5 px-2 text-center">Événements</th>
                    <th className="py-2.5 pl-2 text-right">Candidatures</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.topActiveClubs.map((club, idx) => (
                    <tr
                      key={club.clubId}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pr-3 font-extrabold text-brand-orange">{idx + 1}</td>
                      <td className="py-3 pr-3">
                        <span className="font-bold text-brand-navy dark:text-white">
                          {club.clubName}
                        </span>
                        <span className="block text-[11px] text-slate-400">{club.city}</span>
                      </td>
                      <td className="py-3 px-2 text-center font-semibold">{club.activeOffers}</td>
                      <td className="py-3 px-2 text-center font-semibold">{club.eventsCount}</td>
                      <td className="py-3 pl-2 text-right font-bold text-emerald-600 dark:text-emerald-400">
                        {club.applicationsReceived}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-gold" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Répartition par bassin / ville
            </h2>
          </div>
          {data.byCity.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucune ville enregistrée pour le moment.
            </p>
          ) : (
            <div className="space-y-4">
              {data.byCity.map((item) => (
                <div key={item.city} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-brand-navy dark:text-white">{item.city}</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.players} joueur(s) · {item.clubs} club(s)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-gold transition-all duration-500"
                      style={{ width: `${String(item.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
