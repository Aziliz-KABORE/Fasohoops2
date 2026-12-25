'use client';

import { Copy, Check, KeyRound, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AuthUser, LoginResponse, MfaEnrollmentResponse } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { confirmMfaApi, enrollMfaApi } from '../api/authApi';

interface MfaEnrollmentCardProps {
  pendingUser: AuthUser;
  restrictedToken: string;
  onCompleted: (session: LoginResponse) => void;
  onCancel?: () => void;
}

export function MfaEnrollmentCard({
  pendingUser,
  restrictedToken,
  onCompleted,
  onCancel,
}: MfaEnrollmentCardProps) {
  const { setSession } = useAuthSession();
  const [enrollment, setEnrollment] = useState<MfaEnrollmentResponse | null>(null);
  const [loadingEnroll, setLoadingEnroll] = useState(true);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  useEffect(() => {
    let active = true;
    // Injecte temporairement le JWT restreint pour autoriser POST /api/v1/auth/mfa/enroll et /confirm.
    setSession(restrictedToken, pendingUser);
    enrollMfaApi()
      .then((res) => {
        if (active) {
          setEnrollment(res);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(mapToAppError(err).message);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingEnroll(false);
        }
      });

    return () => {
      active = false;
    };
  }, [pendingUser, restrictedToken, setSession]);

  const handleCopySecret = async () => {
    if (!enrollment) return;
    try {
      await navigator.clipboard.writeText(enrollment.secret);
      setCopiedSecret(true);
      setTimeout(() => {
        setCopiedSecret(false);
      }, 2000);
    } catch {
      setCopiedSecret(false);
    }
  };

  const handleConfirm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = code.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setError('Entrez le code à 6 chiffres généré par votre application d’authentification.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const completed = await confirmMfaApi({ code: cleaned });
      onCompleted(completed);
    } catch (err) {
      setError(mapToAppError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="motion-safe:animate-fade-up space-y-5">
      <div className="space-y-2 text-center">
        <Badge tone="orange">Sécurité obligatoire ({pendingUser.role})</Badge>
        <h2 className="text-2xl font-extrabold text-brand-navy dark:text-white">
          Activez la double authentification (MFA)
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Les comptes <strong>Club</strong> et <strong>Admin FEBBA</strong> doivent lier une
          application d&apos;authentification (Google Authenticator, Authy, 1Password) avant
          d&apos;accéder à leur tableau de bord.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      ) : null}

      {loadingEnroll ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Préparation de votre clé MFA sécurisée...
        </p>
      ) : enrollment ? (
        <div className="space-y-4">
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-[#0D111D]">
            <p className="flex items-center gap-1.5 font-bold text-brand-navy dark:text-white">
              <KeyRound className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              1. Ajoutez cette clé secrète dans votre application TOTP :
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-bold tracking-wider text-brand-navy dark:border-slate-700 dark:bg-surface-cardDark dark:text-brand-gold">
              <span className="break-all">{enrollment.secret}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void handleCopySecret();
                }}
              >
                {copiedSecret ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    Copié
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copier
                  </>
                )}
              </Button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Codes de secours à conserver précieusement :{' '}
              <span className="font-mono font-semibold text-brand-navy dark:text-slate-200">
                {enrollment.backupCodes.join(' · ')}
              </span>
            </p>
          </div>

          <form onSubmit={(e) => void handleConfirm(e)} className="space-y-3" noValidate>
            <Input
              label="2. Saisissez le code à 6 chiffres généré"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
              }}
            />
            <Button type="submit" className="w-full" loading={submitting}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Activer MFA et accéder à mon tableau de bord
            </Button>
          </form>
        </div>
      ) : null}

      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-lg py-1 text-center text-xs font-semibold text-slate-500 hover:underline"
        >
          Revenir
        </button>
      ) : null}
    </Card>
  );
}
