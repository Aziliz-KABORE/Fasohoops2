'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { getHomeRouteForRole, ROUTES } from '@/app/routes';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { loginApi, verifyMfaApi } from '../api/authApi';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuthSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [mfaChallengeToken, setMfaChallengeToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSubmitting, setMfaSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const data = await loginApi(values);
      if (data.mfaRequired && data.mfaChallengeToken) {
        setMfaChallengeToken(data.mfaChallengeToken);
        return;
      }
      if (data.accessToken && data.user) {
        setSession(data.accessToken, data.user);
        router.replace(getHomeRouteForRole(data.user.role));
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    }
  };

  const onVerifyMfa = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mfaChallengeToken) return;
    const trimmed = mfaCode.trim();
    if (!trimmed) {
      setServerError('Saisissez votre code TOTP à 6 chiffres ou un code de secours.');
      return;
    }
    setServerError(null);
    setMfaSubmitting(true);
    try {
      const isTotp = /^\d{6}$/.test(trimmed);
      const data = await verifyMfaApi(
        isTotp
          ? { mfaChallengeToken, code: trimmed }
          : { mfaChallengeToken, backupCode: trimmed.toUpperCase() },
      );
      if (data.accessToken && data.user) {
        setSession(data.accessToken, data.user);
        router.replace(getHomeRouteForRole(data.user.role));
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    } finally {
      setMfaSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card className="space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="font-sans text-2xl font-extrabold text-brand-navy dark:text-white">
            {mfaChallengeToken ? 'Vérification en deux étapes' : 'Connexion'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {mfaChallengeToken
              ? 'Entrez le code à 6 chiffres de votre application TOTP ou un code de secours.'
              : 'Accédez à votre espace FasoHoops.BF'}
          </p>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {serverError}
          </div>
        ) : null}

        {mfaChallengeToken ? (
          <form onSubmit={(e) => void onVerifyMfa(e)} className="space-y-4" noValidate>
            <Input
              label="Code TOTP ou code de secours"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              value={mfaCode}
              onChange={(e) => {
                setMfaCode(e.target.value);
              }}
            />
            <Button type="submit" className="w-full" loading={mfaSubmitting}>
              Valider le code
            </Button>
            <button
              type="button"
              className="w-full text-center text-xs font-medium text-slate-600 hover:underline dark:text-slate-400"
              onClick={() => {
                setMfaChallengeToken(null);
                setMfaCode('');
                setServerError(null);
              }}
            >
              Revenir à la connexion
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4" noValidate>
            <Input
              label="Adresse e-mail"
              type="email"
              autoComplete="email"
              placeholder="amadou@fasohoops.bf"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Se connecter
            </Button>
          </form>
        )}

        <p className="text-center text-xs text-slate-600 dark:text-slate-400">
          Pas encore de compte ?{' '}
          <Link href={ROUTES.register} className="font-semibold text-brand-orange hover:underline">
            S&apos;inscrire
          </Link>
        </p>
      </Card>
    </div>
  );
}
