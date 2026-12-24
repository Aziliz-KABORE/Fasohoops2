'use client';

import { ArrowRight, Clock, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ROUTES } from '@/app/routes';
import { subscriptionsApi } from '@/features/subscriptions/api/subscriptionsApi';
import { type Subscription } from '@/api/contract';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { EmptyState } from '@/shared/ui/EmptyState';

const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  EXPIRED: 'Expire',
  CANCELLED: 'Annule',
};

const SUBSCRIPTION_STATUS_BADGE = {
  ACTIVE: 'success' as const,
  EXPIRED: 'neutral' as const,
  CANCELLED: 'danger' as const,
} as const;

export default function AbonnementsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [planId, setPlanId] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await subscriptionsApi.list();
        setSubscriptions(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur lors du chargement des abonnements');
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const handleCreate = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await subscriptionsApi.create({ planId, durationMonths: 1, autoRenew: false });
      setCreating(false);
      setPlanId('');
      void subscriptionsApi.list().then(setSubscriptions);
    } catch (err) {
      setCreating(false);
      setError(err instanceof Error ? err.message : 'Erreur lors de la creation de labonnement');
    }
  };

  const handleCancel = async (id: string) => {
    if (!window.confirm('Voulez-vous vraiment annuler cet abonnement ?')) return;
    try {
      await subscriptionsApi.cancel(id);
      void subscriptionsApi.list().then(setSubscriptions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de lannulation');
    }
  };

  const onCancelClick = (id: string) => () => {
    handleCancel(id).catch(() => {});
  };

  const onSubmitCreate = (e: React.SyntheticEvent) => {
    e.preventDefault();
    handleCreate(e).catch(() => {});
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl py-8 px-4">
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3 animate-pulse">
            <Clock className="h-8 w-8 text-brand-orange" aria-hidden="true" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Chargement des abonnements...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Une erreur est survenue"
        description={error}
        action={
          <Button
            onClick={() => {
              window.location.reload();
            }}
          >
            Reessayer
          </Button>
        }
      />
    );
  }

  const activeSubscription = subscriptions.find((s) => s.status === 'ACTIVE');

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
                'Accès aux offres de recrutement',
                'Création d annonces illimitees',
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
                'Accès aux offres de recrutement',
                'Création d annonces illimitees',
                'Support prioritaire',
                'Analyses avancées',
              ],
              popular: true,
            },
            {
              id: 'plan-joueur-mensuel',
              name: 'Joueur Mensuel',
              price: '2 500',
              period: 'mois',
              features: [
                'Accès au répertoire des clubs',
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
              <Button
                key="btn"
                variant={plan.popular ? 'primary' : 'outline'}
                onClick={() => {
                  setPlanId(plan.id);
                }}
                className="w-full mt-4"
              >
                Choisir
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {activeSubscription ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Abonnement actif
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Plan : {activeSubscription.planId}
              </p>
            </div>
            <Badge tone={SUBSCRIPTION_STATUS_BADGE[activeSubscription.status]}>
              {SUBSCRIPTION_STATUS_LABELS[activeSubscription.status]}
            </Badge>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="bg-slate-50 rounded-xl p-3 dark:bg-slate-800/50">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                Demarre le
              </span>
              <p className="text-brand-navy dark:text-white font-medium">
                {new Date(activeSubscription.startedAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 dark:bg-slate-800/50">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">
                Expire le
              </span>
              <p className="text-brand-navy dark:text-white font-medium">
                {new Date(activeSubscription.expiresAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={onCancelClick(activeSubscription.id)}
            className="w-full"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Annuler labonnement
          </Button>
        </Card>
      ) : (
        <Card className="space-y-4">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Souscrire un abonnement
          </h2>
          <form onSubmit={onSubmitCreate} className="space-y-4" noValidate>
            <div className="space-y-2">
              <label
                htmlFor="plan-select"
                className="text-sm font-medium text-brand-navy dark:text-slate-200"
              >
                Plan dabonnement
              </label>
              <select
                id="plan-select"
                value={planId}
                onChange={(e) => {
                  setPlanId(e.target.value);
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-surface-cardDark"
              >
                <option value="plan-club-mensuel">Club Mensuel - 5 000 FCFA / mois</option>
                <option value="plan-club-annuel">Club Annuel - 50 000 FCFA / an</option>
                <option value="plan-joueur-mensuel">Joueur Mensuel - 2 500 FCFA / mois</option>
              </select>
            </div>
            <Button type="submit" loading={creating} className="w-full">
              Souscrire maintenant
            </Button>
          </form>
        </Card>
      )}

      {subscriptions.length > 0 && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">Historique</h2>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              {subscriptions.length} abonnement(s)
            </span>
          </div>
          <div className="space-y-3">
            {subscriptions.map((sub) => (
              <Card key={sub.id} className="p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-brand-navy dark:text-white">
                      {sub.planId}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {sub.status === 'ACTIVE'
                        ? `Actif jusqu au ${new Date(sub.expiresAt).toLocaleDateString('fr-FR')}`
                        : `Statut : ${String(SUBSCRIPTION_STATUS_LABELS[sub.status])}`}
                    </p>
                  </div>
                  <Badge tone={SUBSCRIPTION_STATUS_BADGE[sub.status]}>
                    {SUBSCRIPTION_STATUS_LABELS[sub.status]}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
