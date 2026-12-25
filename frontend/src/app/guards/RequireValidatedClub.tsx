import type { ReactNode } from 'react';
import { useAuthSession } from '@/app/providers';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';

export function RequireValidatedClub({ children }: { children: ReactNode }) {
  const { user } = useAuthSession();

  if (user?.role === 'CLUB' && user.validationStatus !== 'APPROVED') {
    return (
      <AccountStatusBanner
        user={user}
        pendingMessage="Votre club est en attente d’homologation par la FEBBA. La publication d’offres, la gestion des effectifs et l’accès aux dossiers mineurs sont désactivés jusqu’à validation."
      />
    );
  }

  return <>{children}</>;
}
