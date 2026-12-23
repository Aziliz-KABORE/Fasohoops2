import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/app/routes';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card className="animate-fade-up flex flex-col items-center space-y-4 text-center">
        <div className="rounded-2xl bg-red-100 p-3.5 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <ShieldAlert className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white">
          Accès refusé (403)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Votre compte ne dispose pas des autorisations nécessaires pour accéder à cette page.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link href={ROUTES.home}>
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour à l&apos;accueil
            </Button>
          </Link>
          <Link href={ROUTES.players}>
            <Button variant="outline">Explorer les joueurs</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
