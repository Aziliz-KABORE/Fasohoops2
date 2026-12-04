import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/shared/hooks/useOnlineStatus';
import { fr } from '@/shared/i18n/fr';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-brand-navy"
    >
      <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{fr.states.offline}</span>
    </div>
  );
}
