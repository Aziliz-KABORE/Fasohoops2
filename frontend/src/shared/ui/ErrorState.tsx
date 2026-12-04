import { AlertTriangle } from 'lucide-react';
import { fr } from '@/shared/i18n/fr';
import { Button } from './Button';
import { Card } from './Card';

export function ErrorState({
  title = fr.states.errorTitle,
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="flex flex-col items-center justify-center border-red-200 py-10 text-center dark:border-red-900/50">
      <div className="mb-3 rounded-full bg-red-100 p-3 text-red-600 dark:bg-red-950/60 dark:text-red-400">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-serif text-2xl text-brand-navy dark:text-white">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          {fr.states.retry}
        </Button>
      ) : null}
    </Card>
  );
}
