import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { acceptConsentApi } from '../api/consentApi';
import { clearConsentTokenFromUrl, readConsentTokenFromFragment } from '../lib/consentToken';
// eslint-disable @typescript-eslint/no-unnecessary-condition

type ConsentState = 'pending' | 'success' | 'error' | 'invalid';

const messages: Record<ConsentState, string> = {
  pending: fr.consent.pending,
  success: fr.consent.success,
  error: fr.consent.error,
  invalid: fr.consent.invalidToken,
};

export default function ConsentAcceptPage() {
  const [state, setState] = useState<ConsentState>('pending');
  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current) {
      return;
    }
    submittedRef.current = true;

    const token = readConsentTokenFromFragment(window.location.hash);
    if (!token) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setState('invalid');
      /* eslint-enable react-hooks/set-state-in-effect */
      clearConsentTokenFromUrl();
      return;
    }

    let active = true;
    void (async () => {
      try {
        await acceptConsentApi({ token });
        if (active) {
          /* eslint-disable @typescript-eslint/no-unnecessary-condition */
          setState('success');
          /* eslint-enable @typescript-eslint/no-unnecessary-condition */
        }
      } catch {
        if (active) {
          /* eslint-disable @typescript-eslint/no-unnecessary-condition */
          setState('error');
          /* eslint-enable @typescript-eslint/no-unnecessary-condition */
        }
      } finally {
        // Le token ne doit jamais rester dans l'URL, même si l'appel échoue.
        clearConsentTokenFromUrl();
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-emerald-600" aria-hidden="true" />
          <h1 className="font-serif text-2xl text-brand-navy dark:text-white">
            {fr.consent.title}
          </h1>
        </div>
        <p role="status" aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
          {messages[state]}
        </p>
        {state === 'pending' ? null : (
          <Link to={ROUTES.home}>
            <Button variant="outline">{fr.consent.backHome}</Button>
          </Link>
        )}
      </Card>
    </div>
  );
}
