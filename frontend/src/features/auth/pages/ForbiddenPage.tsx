import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/routes';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

export default function ForbiddenPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card className="flex flex-col items-center space-y-4 text-center">
        <div className="rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <ShieldAlert className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-sans text-2xl font-extrabold text-brand-navy dark:text-white">
          Accès refusé (403)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Votre compte ne dispose pas des autorisations nécessaires pour accéder à cette page.
        </p>
        <Link to={ROUTES.home}>
          <Button variant="primary">Retour à l&apos;accueil</Button>
        </Link>
      </Card>
    </div>
  );
}
