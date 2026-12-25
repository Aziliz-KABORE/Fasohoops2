'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { ClubOffer, PlayerLevel, PlayerPosition } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { clubPlatformApi } from '@/api/platform/platformApi';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { LEVEL_LABELS, POSITION_LABELS } from '@/shared/data/showcaseData';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton } from '@/shared/ui/Skeleton';

export default function OffersPage() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [position, setPosition] = useState<PlayerPosition | ''>('');
  const [level, setLevel] = useState<PlayerLevel | ''>('');
  const [selectedOffer, setSelectedOffer] = useState<ClubOffer | null>(null);
  const [motivation, setMotivation] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);

  const {
    data: offers = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['club-offers', position, level],
    queryFn: () =>
      clubPlatformApi.listOffers({
        position: position || undefined,
        level: level || undefined,
      }),
    refetchInterval: 30_000,
  });

  const { data: myApplications = [] } = useQuery({
    queryKey: ['my-offer-applications', user?.id],
    queryFn: () => clubPlatformApi.listMyApplications(),
    enabled: Boolean(user),
  });

  const appliedOfferIds = new Set(myApplications.map((app) => app.offerId));

  const applyMutation = useMutation({
    mutationFn: ({ offerId, text }: { offerId: string; text: string }) =>
      clubPlatformApi.applyToOffer(offerId, text),
    onSuccess: async () => {
      setMotivation('');
      setSelectedOffer(null);
      setApplyError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['club-offers'] }),
        queryClient.invalidateQueries({ queryKey: ['my-offer-applications'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-stats-overview'] }),
      ]);
    },
    onError: (err) => {
      setApplyError(mapToAppError(err).message);
    },
  });

  const filteredOffers = offers.filter((offer) => {
    const q = search.trim().toLowerCase();
    if (
      q &&
      !offer.title.toLowerCase().includes(q) &&
      !(offer.clubName ?? '').toLowerCase().includes(q) &&
      !(offer.city ?? '').toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const submitApplication = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedOffer || motivation.trim().length < 10) return;
    applyMutation.mutate({ offerId: selectedOffer.id, text: motivation.trim() });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge tone="orange">Recrutement officiel FEBBA</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Offres de recrutement &amp; Essais
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Consultez les postes publiés en direct par les clubs homologués du Burkina Faso et
            envoyez votre candidature.
          </p>
        </div>

        <Link href={user?.role === 'CLUB' ? ROUTES.clubDashboard : ROUTES.login}>
          <Button variant="secondary">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            {user?.role === 'CLUB' ? 'Publier une offre' : 'Espace club recruteur'}
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-card dark:border-slate-800 dark:bg-surface-cardDark md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Rechercher une offre par poste, club ou ville"
            placeholder="Rechercher un club, une ville, un poste..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
            }}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm text-brand-navy placeholder:text-slate-400 focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100"
          />
        </div>
        <select
          aria-label="Filtrer par poste"
          value={position}
          onChange={(e) => {
            setPosition(e.target.value as PlayerPosition | '');
          }}
          className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-3"
        >
          <option value="">Tous les postes</option>
          <option value="POINT_GUARD">Meneur</option>
          <option value="SHOOTING_GUARD">Arrière</option>
          <option value="SMALL_FORWARD">Ailier</option>
          <option value="POWER_FORWARD">Ailier Fort</option>
          <option value="CENTER">Pivot</option>
        </select>
        <select
          aria-label="Filtrer par niveau"
          value={level}
          onChange={(e) => {
            setLevel(e.target.value as PlayerLevel | '');
          }}
          className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-3"
        >
          <option value="">Tous les niveaux</option>
          <option value="INTERMEDIAIRE">Espoir</option>
          <option value="AVANCE">U18 / Avancé</option>
          <option value="SEMI_PRO">Semi-Pro</option>
          <option value="PRO">Pro / Élite</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-56 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState
          message={mapToAppError(error).message}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : filteredOffers.length === 0 ? (
        <EmptyState
          description="Aucune offre ne correspond aux critères sélectionnés."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch('');
                setPosition('');
                setLevel('');
              }}
            >
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredOffers.map((offer) => {
            const hasApplied = appliedOfferIds.has(offer.id);
            return (
              <Card key={offer.id} interactive className="flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge tone="orange">{POSITION_LABELS[offer.position]}</Badge>
                      <Badge tone="gold">{LEVEL_LABELS[offer.level]}</Badge>
                    </div>
                    <Badge tone="success">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Club FEBBA
                    </Badge>
                  </div>

                  <div>
                    <h2 className="text-xl font-extrabold text-brand-navy dark:text-white">
                      {offer.title}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                        {offer.clubName ?? 'Club homologué'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                        {offer.city ?? 'Burkina Faso'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                        Publiée le {new Date(offer.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {offer.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <Users className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                    {offer.applicantsCount ?? 0} candidature(s)
                  </span>

                  {hasApplied ? (
                    <div className="flex items-center gap-2">
                      <Badge tone="success">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Candidature envoyée
                      </Badge>
                      <Link href={ROUTES.messages}>
                        <Button variant="outline" size="sm">
                          Suivre en messagerie
                        </Button>
                      </Link>
                    </div>
                  ) : user ? (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={user.id === offer.clubAccountId}
                      onClick={() => {
                        setApplyError(null);
                        setSelectedOffer(offer);
                      }}
                    >
                      <Briefcase className="h-4 w-4" aria-hidden="true" />
                      Postuler à l&apos;offre
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Link href={ROUTES.login}>
                      <Button variant="primary" size="sm">
                        Se connecter pour postuler
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {selectedOffer ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-offer-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4 backdrop-blur-sm"
        >
          <Card className="w-full max-w-lg space-y-4">
            <h2
              id="apply-offer-title"
              className="text-xl font-extrabold text-brand-navy dark:text-white"
            >
              Postuler — {selectedOffer.clubName ?? 'Club homologué'}
            </h2>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Offre : {selectedOffer.title}
            </p>
            {applyError ? (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700"
              >
                {applyError}
              </p>
            ) : null}
            <form onSubmit={submitApplication} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="apply-motivation"
                  className="text-sm font-semibold text-brand-navy dark:text-slate-200"
                >
                  Note au recruteur (minimum 10 caractères)
                </label>
                <textarea
                  id="apply-motivation"
                  rows={4}
                  required
                  minLength={10}
                  value={motivation}
                  onChange={(e) => {
                    setMotivation(e.target.value);
                  }}
                  placeholder="Ex. Disponible pour la séance d'essai ce week-end, expérience LNBB..."
                  className="rounded-xl border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedOffer(null);
                  }}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="primary" loading={applyMutation.isPending}>
                  Envoyer ma candidature
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
