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
      <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
        <Inbox className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-serif text-2xl text-brand-navy dark:text-white">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </Card>
  );
}
