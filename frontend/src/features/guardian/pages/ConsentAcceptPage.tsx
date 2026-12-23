'use client';

import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ROUTES } from '@/app/routes';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { acceptConsentApi } from '../api/consentApi';
import { clearConsentTokenFromUrl, readConsentTokenFromFragment } from '../lib/consentToken';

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
    void (async () => {
      try {
        await acceptConsentApi({ token });
        setState('success');
      } catch {
        setState('error');
      } finally {
        // Le token ne doit jamais rester dans l'URL, même si l'appel échoue.
        clearConsentTokenFromUrl();
      }
    })();
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Card className="animate-fade-up space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white">
              {fr.consent.title}
            </h1>
          </div>
          <Badge tone={state === 'success' ? 'success' : state === 'pending' ? 'gold' : 'danger'}>
            Protection mineurs
          </Badge>
        </div>

        <p
          role="status"
          aria-live="polite"
          className="rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 dark:bg-[#0D111D] dark:text-slate-300"
        >
          {messages[state]}
        </p>

        {state === 'pending' ? null : (
          <div className="flex flex-wrap gap-3">
            <Link href={ROUTES.home}>
              <Button variant="outline">{fr.consent.backHome}</Button>
            </Link>
            <Link href={ROUTES.guardianConsents}>
              <Button variant="primary">
                Espace Tuteur
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}
