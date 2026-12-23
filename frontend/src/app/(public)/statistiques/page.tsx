'use client';

import { ArrowRight, Award, BarChart3, Flame, MapPin, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { mockPlayers } from '@/api/mocks/db';
import { ROUTES } from '@/app/routes';
import { ShotChartSvg } from '@/shared/components/ShotChartSvg';
import {
  LEAGUE_STANDINGS,
  POSITION_LABELS,
  REGIONAL_TALENT_STATS,
} from '@/shared/data/showcaseData';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function StatisticsPage() {
  const topScorers = [...mockPlayers].sort((a, b) => b.pts - a.pts);
  const topRebounders = [...mockPlayers].sort((a, b) => b.reb - a.reb);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge tone="orange">Observatoire Statistique LNBB &amp; FEBBA</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Statistiques nationales du basketball
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Classement des clubs, leaders statistiques par catégorie et répartition régionale des
            licenciés au Burkina Faso.
          </p>
        </div>

        <Link href={ROUTES.players}>
          <Button variant="primary">
            Explorer les fiches joueurs
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {/* Leaders Row */}
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Meilleurs marqueurs (PTS / match)
              </h2>
            </div>
            <Badge tone="gold">Top 3</Badge>
          </div>
          <div className="space-y-2.5">
            {topScorers.map((player, idx) => (
              <Link
                key={player.id}
                href={ROUTES.playerDetail(player.id)}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-brand-orange/60 dark:border-slate-700/70 dark:bg-[#0D111D]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-navy text-xs font-extrabold text-white dark:bg-brand-orange">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-navy dark:text-white">
                      {player.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {player.clubName ?? 'Libre'} · {POSITION_LABELS[player.position]}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-brand-orange">
                  {player.pts.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-500" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Domination au rebond (REB / match)
              </h2>
            </div>
            <Badge tone="success">LNBB</Badge>
          </div>
          <div className="space-y-2.5">
            {topRebounders.map((player, idx) => (
              <Link
                key={player.id}
                href={ROUTES.playerDetail(player.id)}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition-colors hover:border-brand-orange/60 dark:border-slate-700/70 dark:bg-[#0D111D]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-xs font-extrabold text-white">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-brand-navy dark:text-white">
                      {player.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {player.clubName ?? 'Libre'} · {player.city}
                    </p>
                  </div>
                </div>
                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                  {player.reb.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Standings + Regional Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="overflow-hidden lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Classement Ligue Nationale (LNBB)
              </h2>
            </div>
            <Badge tone="neutral">Journée 14</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-700">
                  <th className="py-2.5 pr-3">#</th>
                  <th className="py-2.5 pr-3">Club</th>
                  <th className="py-2.5 px-2 text-center">J</th>
                  <th className="py-2.5 px-2 text-center">V</th>
                  <th className="py-2.5 px-2 text-center">D</th>
                  <th className="py-2.5 px-2 text-center">PM</th>
                  <th className="py-2.5 pl-2 text-right">Série</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {LEAGUE_STANDINGS.map((row) => (
                  <tr key={row.team} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-3 font-extrabold text-brand-orange">{row.rank}</td>
                    <td className="py-3 pr-3">
                      <span className="font-bold text-brand-navy dark:text-white">{row.team}</span>
                      <span className="block text-[11px] text-slate-400">{row.city}</span>
                    </td>
                    <td className="py-3 px-2 text-center">{row.played}</td>
                    <td className="py-3 px-2 text-center font-bold text-emerald-600 dark:text-emerald-400">
                      {row.wins}
                    </td>
                    <td className="py-3 px-2 text-center text-slate-500">{row.losses}</td>
                    <td className="py-3 px-2 text-center font-medium">{row.ptsFor.toFixed(1)}</td>
                    <td className="py-3 pl-2 text-right">
                      <Badge tone={row.streak.startsWith('V') ? 'success' : 'neutral'}>
                        {row.streak}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand-gold" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Répartition par bassin régional
            </h2>
          </div>
          <div className="space-y-4">
            {REGIONAL_TALENT_STATS.map((item) => (
              <div key={item.region} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-brand-navy dark:text-white">{item.region}</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {item.players} joueurs · {item.clubs} clubs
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
        </Card>
      </div>

      {/* Interactive Shot Chart Benchmark */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-brand-orange" aria-hidden="true" />
            <h2 className="text-xl font-extrabold text-brand-navy dark:text-white">
              Analyse d&apos;efficacité offensive — Moyennes par zone (LNBB)
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Cliquez sur une zone du demi-terrain pour comparer
          </span>
        </div>
        <ShotChartSvg playerName="Moyenne Élite LNBB" />
      </Card>
    </div>
  );
}
