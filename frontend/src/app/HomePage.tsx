'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  Calendar,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { API_BASE, PLAYER_ENDPOINTS, type PlayerSummary } from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import type { PageResponse } from '@/api/http/types';
import { clubPlatformApi, statsApi } from '@/api/platform/platformApi';
import { eventsApi } from '@/features/events/api/eventsApi';
import { BasketballCourtHero } from '@/shared/components/BasketballCourtHero';
import { POSITION_LABELS } from '@/shared/data/showcaseData';
import { formatHeightCm } from '@/shared/lib/formatters';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ROUTES } from './routes';

export function HomePage() {
  const { data: stats } = useQuery({
    queryKey: ['platform-stats-overview'],
    queryFn: () => statsApi.getOverview(),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });

  const { data: playersPage } = useQuery({
    queryKey: ['home-featured-players'],
    queryFn: async () => {
      const res = await axiosClient.get<PageResponse<PlayerSummary>>(
        `${API_BASE}${PLAYER_ENDPOINTS.list}`,
        { params: { page: 0, size: 3 } },
      );
      return res.data;
    },
    refetchInterval: 30_000,
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['home-featured-offers'],
    queryFn: () => clubPlatformApi.listOffers(),
    refetchInterval: 30_000,
  });

  const { data: events = [] } = useQuery({
    queryKey: ['home-next-event'],
    queryFn: () => eventsApi.list({ isPublic: true }),
    refetchInterval: 30_000,
  });

  const featuredPlayers = (playersPage?.content ?? []).slice(0, 3);
  const featuredOffers = offers.slice(0, 2);
  const nextEvent = events[0] ?? null;

  const platformHighlights = [
    {
      label: 'Joueurs inscrits',
      value: stats ? String(stats.totalPlayers) : '—',
      note: stats ? `${String(stats.visiblePlayers)} profils visibles` : 'Chargement temps réel',
    },
    {
      label: 'Clubs homologués',
      value: stats ? String(stats.approvedClubs) : '—',
      note: stats ? `${String(stats.approvedCoaches)} coachs validés` : 'Validation FEBBA',
    },
    {
      label: 'Villes actives',
      value: stats ? String(stats.activeCitiesCount) : '—',
      note: 'Bassins Burkina Faso',
    },
    {
      label: 'Consentements tuteurs',
      value: stats ? String(stats.activeConsents) : '—',
      note: 'Protection mineurs active',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6">
      {/* Arena Hero — blended theme-aware background with guaranteed AA contrast */}
      <section
        style={{ backgroundImage: 'var(--hero-bg)' }}
        className="relative isolate overflow-hidden rounded-3xl border border-slate-200/80 px-5 py-10 text-brand-navy shadow-card dark:border-slate-800 dark:text-white sm:px-12 sm:py-16 lg:py-20"
      >
        <BasketballCourtHero />

        <div className="relative z-10 max-w-2xl space-y-6">
          <div className="motion-safe:animate-fade-up inline-flex items-center gap-2 rounded-pill border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold tracking-wide text-orange-800 dark:border-brand-gold/30 dark:bg-white/10 dark:text-brand-gold">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fédération Burkinabè de Basketball · Saison 2026-2027</span>
          </div>

          <h1 className="motion-safe:animate-fade-up stagger-1 text-3xl font-extrabold leading-[1.1] tracking-tight text-brand-navy dark:text-white sm:text-5xl lg:text-6xl">
            Révélez les talents du{' '}
            <span className="text-brand-orange dark:text-brand-gold">basketball burkinabè.</span>
          </h1>

          <p className="motion-safe:animate-fade-up stagger-2 max-w-xl text-base leading-relaxed text-slate-700 dark:text-slate-200 sm:text-lg">
            Annuaire officiel des joueurs, détections nationales, offres de recrutement certifiées
            et statistiques temps réel — conçu pour propulser chaque joueur vers le haut niveau.
          </p>

          <div className="motion-safe:animate-fade-up stagger-3 flex flex-wrap items-center gap-3 pt-1">
            <Link href={ROUTES.players}>
              <Button size="lg" variant="primary" className="rounded-pill px-7">
                Explorer les joueurs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href={ROUTES.offers}>
              <Button
                size="lg"
                variant="outline"
                className="rounded-pill border-slate-300 bg-white/80 text-brand-navy hover:bg-slate-100 dark:border-white/25 dark:bg-white/5 dark:text-white dark:hover:bg-white/15"
              >
                Voir les offres
              </Button>
            </Link>
            <Link href={ROUTES.register}>
              <Button
                size="lg"
                variant="ghost"
                className="rounded-pill text-brand-orange hover:bg-orange-50 dark:text-brand-gold dark:hover:bg-white/10"
              >
                Créer un compte
              </Button>
            </Link>
          </div>
        </div>

        {/* Scoreboard Live Telemetry Bar */}
        <div className="motion-safe:animate-fade-up stagger-4 relative z-10 mt-10 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-8 dark:border-white/15 sm:grid-cols-4">
          {platformHighlights.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200/80 bg-white/85 px-4 py-3 backdrop-blur-sm dark:border-white/10 dark:bg-white/5"
            >
              <span className="block text-2xl font-extrabold text-brand-orange dark:text-brand-gold sm:text-3xl">
                {stat.value}
              </span>
              <span className="mt-0.5 block text-xs font-bold text-brand-navy dark:text-white">
                {stat.label}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-300">{stat.note}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Players */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge tone="orange">Talents à la une</Badge>
            <h2 className="mt-2 text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
              Profils suivis par les recruteurs
            </h2>
          </div>
          <Link href={ROUTES.players}>
            <Button variant="outline" size="sm">
              Tout l&apos;annuaire
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        {featuredPlayers.length === 0 ? (
          <Card className="p-6 text-sm text-slate-600 dark:text-slate-300">
            Aucun profil joueur public visible pour le moment.{' '}
            <Link href={ROUTES.register} className="font-bold text-brand-orange underline">
              Inscrivez votre profil
            </Link>{' '}
            pour apparaître dès validation.
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {featuredPlayers.map((player, index) => {
              const displayName = player.displayName ?? player.fullName;
              const positionLabel = player.position
                ? POSITION_LABELS[player.position]
                : 'Poste à préciser';
              return (
                <Link
                  key={player.id}
                  href={ROUTES.playerDetail(player.id)}
                  className="group block focus-visible:outline-none"
                >
                  <Card
                    interactive
                    className={`animate-fade-up h-full stagger-${String((index % 3) + 1)}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-lg font-extrabold text-white shadow-sm">
                          {displayName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-brand-navy transition-colors group-hover:text-brand-orange dark:text-white">
                            {displayName}
                          </h3>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {positionLabel}
                          </p>
                        </div>
                      </div>
                      {player.febbaLicensed ? (
                        <Badge tone="success">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          FEBBA
                        </Badge>
                      ) : null}
                    </div>

                    <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                      <span>
                        {player.clubName ?? 'Agent libre'} · {player.city ?? 'Burkina Faso'} ·{' '}
                        {formatHeightCm(player.heightCm)}
                      </span>
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center dark:bg-[#0D111D]">
                      <div>
                        <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                          {typeof player.pts === 'number' ? player.pts.toFixed(1) : '—'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          PTS
                        </span>
                      </div>
                      <div>
                        <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                          {typeof player.reb === 'number' ? player.reb.toFixed(1) : '—'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          REB
                        </span>
                      </div>
                      <div>
                        <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                          {typeof player.ast === 'number' ? player.ast.toFixed(1) : '—'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          AST
                        </span>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Recruitment + Event Split */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-orange-50 p-2.5 text-brand-orange dark:bg-orange-950/60">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-brand-navy dark:text-white">
                  Opportunités de recrutement
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Offres publiées en direct par les clubs homologués FEBBA
                </p>
              </div>
            </div>
            <Link href={ROUTES.offers}>
              <Button variant="ghost" size="sm">
                Toutes les offres
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>

          {featuredOffers.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aucune offre publiée actuellement.
            </p>
          ) : (
            <div className="space-y-3">
              {featuredOffers.map((offer) => (
                <Link
                  key={offer.id}
                  href={ROUTES.offers}
                  className="block rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition-all duration-ui hover:border-brand-orange/60 hover:bg-white dark:border-slate-700/70 dark:bg-[#0D111D] dark:hover:bg-slate-800/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-brand-navy dark:text-white">
                      {offer.title}
                    </h3>
                    <Badge tone="gold">{POSITION_LABELS[offer.position]}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {offer.clubName ?? 'Club homologué FEBBA'} · {offer.city ?? 'Burkina Faso'} ·{' '}
                    {offer.applicantsCount ?? 0} candidature(s)
                  </p>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between bg-gradient-to-br from-brand-navy to-[#1E2542] text-white lg:col-span-5">
          {nextEvent ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="orange">Prochain événement</Badge>
                <Calendar className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">{nextEvent.title}</h2>
              <p className="text-sm leading-relaxed text-slate-200">{nextEvent.description}</p>
              <div className="space-y-1.5 pt-2 text-xs text-slate-300">
                <p>
                  <strong className="text-white">Date :</strong>{' '}
                  {new Date(nextEvent.startAt).toLocaleDateString('fr-FR', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                </p>
                <p>
                  <strong className="text-white">Lieu :</strong> {nextEvent.location},{' '}
                  {nextEvent.city}
                </p>
                <p>
                  <strong className="text-brand-gold">
                    {nextEvent.maxParticipants !== null
                      ? `${String(Math.max(0, nextEvent.maxParticipants - (nextEvent.registeredCount ?? 0)))} places restantes`
                      : 'Places ouvertes'}
                  </strong>
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge tone="orange">Calendrier fédéral</Badge>
                <Calendar className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">Événements à venir</h2>
              <p className="text-sm leading-relaxed text-slate-200">
                Consultez les prochaines détections et tournois officiels publiés par les clubs.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={ROUTES.events} className="flex-1">
              <Button variant="primary" className="w-full">
                Voir le calendrier
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href={ROUTES.stats}>
              <Button variant="outline" className="border-white/25 text-white hover:bg-white/10">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Stats temps réel
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      {/* 3 Pillars */}
      <section className="grid gap-5 sm:grid-cols-3">
        <Card interactive>
          <div className="inline-flex rounded-xl bg-orange-50 p-2.5 text-brand-orange dark:bg-orange-950/60">
            <Users className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-brand-navy dark:text-white">
            Détection nationale
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Ouagadougou, Bobo-Dioulasso, Koudougou, Banfora : chaque talent gagne en visibilité
            devant les coachs et recruteurs.
          </p>
        </Card>
        <Card interactive>
          <div className="inline-flex rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/60 dark:text-brand-gold">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-brand-navy dark:text-white">
            Protection des mineurs
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Consentement parental vérifié par lien sécurisé et coordonnées personnelles masquées par
            défaut sur les fiches publiques.
          </p>
        </Card>
        <Card interactive>
          <div className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-brand-navy dark:text-white">
            Homologation FEBBA
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Clubs, entraîneurs et agents validés par la fédération pour garantir un recrutement
            transparent et structuré.
          </p>
        </Card>
      </section>

      {/* Bottom CTA */}
      <section className="court-grid-bg relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-surface-cardDark sm:p-10">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-orange">
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>Passez au niveau supérieur</span>
            </div>
            <h2 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
              Prêt à présenter votre profil aux clubs du Faso ?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Créez votre fiche gratuite, suivez les détections et connectez-vous aux clubs
              homologués FEBBA.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href={ROUTES.register}>
              <Button size="lg" variant="primary">
                <Award className="h-4 w-4" aria-hidden="true" />
                Démarrer gratuitement
              </Button>
            </Link>
            <Link href={ROUTES.subscriptions}>
              <Button size="lg" variant="outline">
                Voir les abonnements
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
