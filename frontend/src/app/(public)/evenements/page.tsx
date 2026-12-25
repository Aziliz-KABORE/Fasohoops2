'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, MapPin, Ticket, CheckCircle2, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { type EventType } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { eventsApi } from '@/features/events/api/eventsApi';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  MATCH: 'Match',
  TRAINING: 'Entraînement',
  TOURNAMENT: 'Tournoi',
  MEETING: 'Réunion',
  OTHER: 'Autre',
};

const EVENT_TYPE_BADGE: Record<EventType, 'success' | 'gold' | 'orange' | 'neutral'> = {
  MATCH: 'success',
  TRAINING: 'neutral',
  TOURNAMENT: 'gold',
  MEETING: 'neutral',
  OTHER: 'neutral',
};

const categories: Array<'Tous' | EventType> = [
  'Tous',
  'MATCH',
  'TRAINING',
  'TOURNAMENT',
  'MEETING',
  'OTHER',
];

export default function EventsPage() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<'Tous' | EventType>('Tous');
  const [actionError, setActionError] = useState<string | null>(null);

  const {
    data: events = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['public-events'],
    queryFn: () => eventsApi.list(),
    refetchInterval: 30_000,
  });

  const { data: registeredIds = [] } = useQuery({
    queryKey: ['my-event-registrations', user?.id],
    queryFn: () => eventsApi.myRegistrations(),
    enabled: Boolean(user),
  });

  const toggleMutation = useMutation({
    mutationFn: async ({
      eventId,
      currentlyRegistered,
    }: {
      eventId: string;
      currentlyRegistered: boolean;
    }) => (currentlyRegistered ? eventsApi.unregister(eventId) : eventsApi.register(eventId)),
    onSuccess: async () => {
      setActionError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['public-events'] }),
        queryClient.invalidateQueries({ queryKey: ['my-event-registrations'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-stats-overview'] }),
      ]);
    },
    onError: (err) => {
      setActionError(mapToAppError(err).message);
    },
  });

  const visibleEvents = events.filter((evt) =>
    selectedCategory === 'Tous' ? true : evt.eventType === selectedCategory,
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl py-8 px-4">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3 animate-pulse">
            <Clock className="h-8 w-8 text-brand-orange" aria-hidden="true" />
            <p className="text-sm text-slate-600 dark:text-slate-300">Chargement des événements…</p>
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ErrorState
          message={mapToAppError(error).message}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Badge tone="gold">Calendrier Officiel 2026-2027</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Événements, Tournois &amp; Détections
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Camps fédéraux, journées de détection U18/Seniors et tournois homologués à travers tout
            le Burkina Faso.
          </p>
        </div>

        <Link href={ROUTES.players}>
          <Button variant="outline">
            Voir les talents détectés
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {actionError ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {actionError}
        </p>
      ) : null}

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
              }}
              className={cn(
                'min-h-[42px] rounded-pill px-4 text-sm font-semibold transition-all',
                active
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-orange/50 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
              )}
            >
              {cat === 'Tous' ? 'Tous' : EVENT_TYPE_LABELS[cat]}
            </button>
          );
        })}
      </div>

      {visibleEvents.length === 0 ? (
        <EmptyState
          title="Aucun événement"
          description="Aucun événement ne correspond à vos critères de recherche."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {visibleEvents.map((evt) => {
            const isRegistered = registeredIds.includes(evt.id);
            const startsAt = new Date(evt.startAt);
            const registeredCount = evt.registeredCount ?? 0;
            const spotsLabel =
              evt.maxParticipants !== null
                ? `${String(Math.max(0, evt.maxParticipants - registeredCount))} / ${String(evt.maxParticipants)} places`
                : `${String(registeredCount)} inscrit(s)`;

            return (
              <Card key={evt.id} interactive className="flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={EVENT_TYPE_BADGE[evt.eventType]}>
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {EVENT_TYPE_LABELS[evt.eventType]}
                    </Badge>
                    <span className="text-xs font-bold text-brand-orange">{spotsLabel}</span>
                  </div>

                  <h2 className="text-xl font-extrabold text-brand-navy dark:text-white">
                    {evt.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {evt.description}
                  </p>

                  <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-[#0D111D]">
                    <p className="flex items-center gap-2 font-semibold text-brand-navy dark:text-white">
                      <Clock className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                      <span>
                        {startsAt.toLocaleDateString('fr-FR', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })}{' '}
                        à{' '}
                        {startsAt.toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                    <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                      <span>
                        {evt.location} · {evt.city}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {user ? (
                    <Button
                      variant={isRegistered ? 'secondary' : 'primary'}
                      className="w-full"
                      loading={toggleMutation.isPending}
                      onClick={() => {
                        toggleMutation.mutate({
                          eventId: evt.id,
                          currentlyRegistered: isRegistered,
                        });
                      }}
                    >
                      {isRegistered ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          Inscription confirmée (annuler)
                        </>
                      ) : (
                        <>
                          <Ticket className="h-4 w-4" aria-hidden="true" />
                          Réserver ma place
                        </>
                      )}
                    </Button>
                  ) : (
                    <Link href={ROUTES.login} className="block">
                      <Button variant="outline" className="w-full">
                        Se connecter pour réserver
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
