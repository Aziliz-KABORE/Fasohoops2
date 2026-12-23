'use client';

import { ArrowRight, Calendar, CheckCircle2, MapPin, Ticket, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ROUTES } from '@/app/routes';
import { BASKETBALL_EVENTS, type BasketballEventItem } from '@/shared/data/showcaseData';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const categories: Array<'Tous' | BasketballEventItem['category']> = [
  'Tous',
  'Détection',
  'Tournoi',
  'Camp FEBBA',
];

export default function EventsPage() {
  const [selectedCategory, setSelectedCategory] = useState<
    'Tous' | BasketballEventItem['category']
  >('Tous');
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);

  const visibleEvents = BASKETBALL_EVENTS.filter((evt) =>
    selectedCategory === 'Tous' ? true : evt.category === selectedCategory,
  );

  const toggleRegistration = (id: string) => {
    setRegisteredIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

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
                'min-h-[42px] rounded-pill px-4 text-sm font-semibold transition-all duration-ui',
                active
                  ? 'bg-brand-orange text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-orange/50 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {visibleEvents.map((evt) => {
          const isRegistered = registeredIds.includes(evt.id);
          return (
            <Card key={evt.id} interactive className="flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    tone={
                      evt.category === 'Détection'
                        ? 'orange'
                        : evt.category === 'Tournoi'
                          ? 'gold'
                          : 'success'
                    }
                  >
                    <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                    {evt.category}
                  </Badge>
                  <span className="text-xs font-bold text-brand-orange">
                    {evt.spotsRemaining - (isRegistered ? 1 : 0)} places dispo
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
                    <Calendar className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                    <span>{evt.dateLabel}</span>
                  </p>
                  <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                    <span>
                      {evt.venue} · {evt.city}
                    </span>
                  </p>
                  <p className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Users className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                    <span>{evt.ageGroup}</span>
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Organisé par : {evt.organizer}
                </p>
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
    </div>
  );
}
