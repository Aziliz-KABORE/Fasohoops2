import type { ReactNode } from 'react';
import { useAuthSession } from '@/app/providers';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';

export function RequireValidatedClub({ children }: { children: ReactNode }) {
  const { user } = useAuthSession();

  if (user?.role === 'CLUB' && user.validationStatus !== 'APPROVED') {
    return (
      <Card className="border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30">
        <Badge tone="gold">{fr.statuses.PENDING}</Badge>
        <p className="mt-2 text-sm text-brand-navy dark:text-slate-200">
          Votre club est en attente d&apos;homologation par la FEBBA. La publication d&apos;offres
          et la création d&apos;événements seront débloquées dès validation.
        </p>
      </Card>
    );
  }

  return <>{children}</>;
}
