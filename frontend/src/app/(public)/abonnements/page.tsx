'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/app/routes';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function AbonnementsPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Badge tone="neutral">Abonnements</Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
            Mes abonnements
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Gerer vos abonnements et vos paiements FasoHoops.
          </p>
        </div>

        <Link href={ROUTES.dashboard}>
          <Button variant="outline">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            Retour au tableau de bord
          </Button>
        </Link>
      </div>

      {/* Formules d'abonnement */}
      <section className="mt-8">
        <h2 className="text-2xl font-extrabold text-brand-navy dark:text-white mb-6">
          Des formules adaptées
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              id: 'plan-club-mensuel',
              name: 'Club Mensuel',
              price: '5 000',
              period: 'mois',
              features: [
                'Acces aux offres de recrutement',
                'Creation d annonces illimitees',
                'Support prioritaire',
              ],
              popular: false,
            },
            {
              id: 'plan-club-annuel',
              name: 'Club Annuel',
              price: '50 000',
              period: 'an',
              features: [
                'Acces aux offres de recrutement',
                'Creation d annonces illimitees',
                'Support prioritaire',
                'Analysees avancees',
              ],
              popular: true,
            },
            {
              id: 'plan-joueur-mensuel',
              name: 'Joueur Mensuel',
              price: '2 500',
              period: 'mois',
              features: [
                'Acces au repertoire des clubs',
                'Alertes nouvelles offres',
                'Profil joueur visible',
              ],
              popular: false,
            },
          ].map((plan) => (
            <Card
              key={plan.id}
              className={`flex flex-col p-6 relative ${
                plan.popular
                  ? 'border-brand-orange bg-brand-orange/5 dark:border-brand-orange/30'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              {plan.popular && (
                <Badge tone="orange" className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Populaire
                </Badge>
              )}
              <h3 className="text-lg font-extrabold text-brand-navy dark:text-white">
                {plan.name}
              </h3>
              <div className="my-4 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-brand-navy dark:text-white">
                  {plan.price}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  FCFA / {plan.period}
                </span>
              </div>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="text-brand-orange">&#10003;</span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href={ROUTES.login} className="block text-center">
                <Button variant={plan.popular ? 'primary' : 'outline'} className="w-full mt-4">
                  Choisir
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <div className="bg-slate-50 rounded-xl p-6 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
        <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-4">
          Comment souscrire ?
        </h3>
        <ol className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
          <li>Connectez-vous à votre compte FasoHoops</li>
          <li>Choisissez la formule adaptee à vos besoins</li>
          <li>Effectuez le paiement via CinetPay Mobile Money</li>
          <li>Votre abonnement est activé immediatement</li>
        </ol>
      </div>
    </div>
  );
}
