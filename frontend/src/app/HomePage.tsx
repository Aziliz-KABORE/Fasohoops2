'use client';

import { ArrowRight, ShieldCheck, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from './routes';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export function HomePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <section className="relative overflow-hidden rounded-2xl bg-brand-navy px-6 py-12 text-white shadow-elevated sm:px-12 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <Badge tone="gold">Fédération Burkinabè de Basketball</Badge>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
            Révélez les talents du basketball burkinabè.
          </h1>
          <p className="text-base text-slate-200 sm:text-lg">
            Annuaire officiel des joueurs, recrutement certifié par les clubs et suivi fédéral pensé
            pour les réalités du terrain.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href={ROUTES.players}>
              <Button size="lg" variant="primary">
                Explorer les joueurs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href={ROUTES.register}>
              <Button
                size="lg"
                variant="outline"
                className="border-slate-500 text-white hover:bg-slate-800"
              >
                Créer un compte
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card>
          <Users className="h-6 w-6 text-brand-orange" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Détection nationale
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Ouagadougou, Bobo-Dioulasso, Koudougou : chaque talent gagne en visibilité.
          </p>
        </Card>
        <Card>
          <ShieldCheck className="h-6 w-6 text-brand-gold" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Protection des mineurs
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Consentement parental vérifié et coordonnées masquées par défaut.
          </p>
        </Card>
        <Card>
          <Trophy className="h-6 w-6 text-brand-orange" aria-hidden="true" />
          <h2 className="mt-3 font-serif text-2xl text-brand-navy dark:text-white">
            Validation FEBBA
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Clubs, entraîneurs et agents homologués pour un recrutement fiable.
          </p>
        </Card>
      </section>
    </div>
  );
}
