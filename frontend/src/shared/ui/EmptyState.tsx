import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { fr } from '@/shared/i18n/fr';
import { Card } from './Card';

export function EmptyState({
  title = fr.states.emptyTitle,
  description,
  action,
}: {
  title?: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 rounded-full bg-orange-50 p-3.5 text-brand-orange dark:bg-orange-950/50 dark:text-brand-gold">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-brand-navy dark:text-white">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  );
}
