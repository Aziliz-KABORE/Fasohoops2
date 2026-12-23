'use client';

import { ArrowRight, Check, CreditCard, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/app/routes';
import { SUBSCRIPTION_TIERS, type SubscriptionTier } from '@/shared/data/showcaseData';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

export default function SubscriptionsPage() {
  const router = useRouter();
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);
  const [phone, setPhone] = useState('+226 70 00 00 00');
  const [operator, setOperator] = useState<'ORANGE' | 'MOOV' | 'CARD'>('ORANGE');

  const handleCheckout = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedTier) return;
    const txId = `FH-${String(Date.now()).slice(-6)}`;
    router.push(
      `${ROUTES.paymentReturn}?tx=${encodeURIComponent(txId)}&plan=${encodeURIComponent(selectedTier.name)}&amount=${String(selectedTier.priceFcfa)}&status=SUCCEEDED`,
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <Badge tone="gold">Paiement local CinetPay · Orange Money &amp; Moov Money</Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
          Des formules adaptées au basketball burkinabè
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Commencez gratuitement en tant que joueur licencié ou activez des outils avancés de
          scouting et de recrutement.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {SUBSCRIPTION_TIERS.map((tier) => (
          <Card
            key={tier.id}
            interactive
            className={cn(
              'relative flex flex-col justify-between space-y-6',
              tier.highlighted &&
                'border-2 border-brand-orange shadow-elevated dark:border-brand-orange',
            )}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {tier.audience}
                </span>
                {tier.badge ? (
                  <Badge tone={tier.highlighted ? 'orange' : 'gold'}>
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {tier.badge}
                  </Badge>
                ) : null}
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-brand-navy dark:text-white">
                  {tier.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-brand-orange">
                    {tier.priceFcfa === 0
                      ? '0 FCFA'
                      : `${tier.priceFcfa.toLocaleString('fr-FR')} FCFA`}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tier.periodLabel}
                  </span>
                </div>
              </div>

              <ul className="space-y-2.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span className="text-slate-700 dark:text-slate-300">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {tier.priceFcfa === 0 ? (
              <Link href={ROUTES.register}>
                <Button variant="outline" className="w-full">
                  Créer mon compte gratuit
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            ) : (
              <Button
                variant={tier.highlighted ? 'primary' : 'secondary'}
                className="w-full"
                onClick={() => {
                  setSelectedTier(tier);
                }}
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Activer via CinetPay
              </Button>
            )}
          </Card>
        ))}
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 dark:bg-[#0D111D]">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-brand-navy dark:text-white">
              Transactions sécurisées par clé d&apos;idempotence
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Aucun double débit possible. Reçu officiel FEBBA / FasoHoops généré immédiatement.
            </p>
          </div>
        </div>
        <Link href={ROUTES.players}>
          <Button variant="ghost" size="sm">
            Explorer l&apos;annuaire
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </Card>

      {selectedTier ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4 backdrop-blur-sm"
        >
          <Card className="w-full max-w-md space-y-5">
            <div>
              <Badge tone="orange">Paiement CinetPay</Badge>
              <h2
                id="checkout-title"
                className="mt-2 text-xl font-extrabold text-brand-navy dark:text-white"
              >
                {selectedTier.name} — {selectedTier.priceFcfa.toLocaleString('fr-FR')} FCFA
              </h2>
            </div>

            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'ORANGE', label: 'Orange Money' },
                    { id: 'MOOV', label: 'Moov Money' },
                    { id: 'CARD', label: 'Carte Bancaire' },
                  ] as const
                ).map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      setOperator(op.id);
                    }}
                    className={cn(
                      'rounded-xl border px-2 py-2.5 text-xs font-bold transition-colors',
                      operator === op.id
                        ? 'border-brand-orange bg-orange-50 text-brand-orange dark:bg-orange-950/40 dark:text-brand-gold'
                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300',
                    )}
                  >
                    {op.label}
                  </button>
                ))}
              </div>

              <Input
                label="Numéro Mobile Money / Contact"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
                required
              />

              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-[#0D111D] dark:text-slate-300">
                <Smartphone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                <span>Simulation CinetPay prête : vous serez redirigé vers votre reçu.</span>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedTier(null);
                  }}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="primary">
                  Confirmer le paiement
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
