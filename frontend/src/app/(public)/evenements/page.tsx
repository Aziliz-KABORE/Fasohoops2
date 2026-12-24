'use client';

import { Calendar, MapPin, Ticket, CheckCircle2, ArrowRight, Clock } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ROUTES } from '@/app/routes';
import { type Event, type EventType } from '@/api/contract';
import { fr } from '@/shared/i18n/fr';
import { eventsApi } from '@/features/events/api/eventsApi';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';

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
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<'Tous' | EventType>('Tous');
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await eventsApi.list();
        setEvents(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const visibleEvents = events.filter((evt) =>
    selectedCategory === 'Tous' ? true : evt.eventType === selectedCategory,
  );

  const toggleRegistration = (id: string) => {
    setRegisteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  if (loading) {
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

  if (error) {
    return (
      <EmptyState
        title={fr.states.errorTitle}
        description={error}
        action={
          <Button
            onClick={() => {
              window.location.reload();
            }}
          >
            Réessayer
          </Button>
        }
      />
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
            return (
              <Card key={evt.id} interactive className="flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={EVENT_TYPE_BADGE[evt.eventType]}>
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {EVENT_TYPE_LABELS[evt.eventType]}
                    </Badge>
                    <span className="text-xs font-bold text-brand-orange">
                      {evt.maxParticipants !== null ? evt.maxParticipants : '∞'} places
                    </span>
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
                  <Button
                    variant={isRegistered ? 'secondary' : 'primary'}
                    className="w-full"
                    onClick={() => {
                      toggleRegistration(evt.id);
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
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
