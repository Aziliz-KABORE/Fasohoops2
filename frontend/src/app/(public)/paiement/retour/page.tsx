'use client';

import { ArrowRight, CheckCircle2, Clock, Printer, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { ROUTES } from '@/app/routes';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function PaymentReturnContent() {
  const params = useSearchParams();
  const txId = params.get('tx') ?? 'FH-202601';
  const plan = params.get('plan') ?? 'Pro Talent';
  const amount = Number(params.get('amount') ?? '2500');
  const status = params.get('status') ?? 'SUCCEEDED';

  const isSuccess = status === 'SUCCEEDED';
  const isPending = status === 'PENDING';

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <Card className="animate-fade-up space-y-6 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          {isSuccess ? (
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          ) : isPending ? (
            <Clock className="h-9 w-9 text-amber-500" aria-hidden="true" />
          ) : (
            <XCircle className="h-9 w-9 text-red-500" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-2">
          <Badge tone={isSuccess ? 'success' : isPending ? 'gold' : 'danger'}>
            {isSuccess ? 'Paiement confirmé' : isPending ? 'En attente de validation' : 'Échec'}
          </Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            {isSuccess
              ? 'Votre abonnement est activé !'
              : isPending
                ? 'Vérification CinetPay en cours'
                : 'Transaction non finalisée'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Référence de transaction :{' '}
            <strong className="text-brand-navy dark:text-white">{txId}</strong>
          </p>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-sm dark:border-slate-700 dark:bg-[#0D111D]">
          <div className="flex justify-between">
            <span className="text-slate-500">Formule</span>
            <span className="font-bold text-brand-navy dark:text-white">{plan}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Montant réglé</span>
            <span className="font-bold text-brand-orange">
              {Number.isFinite(amount) ? amount.toLocaleString('fr-FR') : '2 500'} FCFA
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Opérateur</span>
            <span className="font-semibold text-brand-navy dark:text-white">CinetPay BF</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              window.print();
            }}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimer le reçu
          </Button>
          <Link href={ROUTES.profile}>
            <Button variant="primary">
              Accéder à mon profil
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href={ROUTES.subscriptions}>
            <Button variant="ghost">Voir les formules</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentReturnRoute() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-12 text-center text-sm text-slate-500">
          Vérification du paiement...
        </div>
      }
    >
      <PaymentReturnContent />
    </Suspense>
  );
}
