'use client';

import { ArrowRight, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { AuthUser } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { getPostLoginRedirect, readRedirectFromSearch, ROUTES } from '@/app/routes';
import { zodResolver } from '@/shared/lib/zodResolver';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { forgotPasswordApi, loginApi, verifyMfaApi } from '../api/authApi';
import { MfaEnrollmentCard } from '../components/MfaEnrollmentCard';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';

const demoAccounts = [
  { label: 'Joueur (Amadou)', email: 'amadou.ouedraogo@fasohoops.bf', pass: 'fasohoops-demo' },
  { label: 'Club (ASFB)', email: 'contact@asfb-basket.bf', pass: 'fasohoops-demo' },
];

export default function LoginPage() {
  const router = useRouter();
  const { user, isLoadingSession, setSession } = useAuthSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [mfaChallengeToken, setMfaChallengeToken] = useState<string | null>(null);
  const [pendingMfaEnroll, setPendingMfaEnroll] = useState<{
    token: string;
    user: AuthUser;
  } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSubmitting, setMfaSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const mocksEnabled =
    process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' && process.env.NODE_ENV !== 'production';

  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Si l'utilisateur est déjà connecté (session active), le rediriger automatiquement vers son dashboard.
  useEffect(() => {
    if (!isLoadingSession && user && !pendingMfaEnroll && !mfaChallengeToken) {
      const from =
        typeof window !== 'undefined' ? readRedirectFromSearch(window.location.search) : null;
      router.replace(getPostLoginRedirect(user, from));
    }
  }, [isLoadingSession, mfaChallengeToken, pendingMfaEnroll, router, user]);

  const completeLoginRedirect = (accessToken: string, loggedUser: AuthUser) => {
    setSession(accessToken, loggedUser);
    const from =
      typeof window !== 'undefined' ? readRedirectFromSearch(window.location.search) : null;
    router.replace(getPostLoginRedirect(loggedUser, from));
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    setInfoMessage(null);
    try {
      const data = await loginApi(values);
      if (data.mfaRequired && data.mfaChallengeToken) {
        setMfaChallengeToken(data.mfaChallengeToken);
        return;
      }
      if (data.mfaEnrollmentRequired && data.accessToken && data.user) {
        setPendingMfaEnroll({ token: data.accessToken, user: data.user });
        return;
      }
      if (data.accessToken && data.user) {
        completeLoginRedirect(data.accessToken, data.user);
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
        completeLoginRedirect(data.accessToken, data.user);
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    } finally {
      setMfaSubmitting(false);
    }
  };

  const onForgotSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setServerError('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    setForgotLoading(true);
    setServerError(null);
    try {
      const res = await forgotPasswordApi(forgotEmail.trim());
      setInfoMessage(res.message);
      setShowForgot(false);
    } catch (err) {
      setServerError(mapToAppError(err).message);
    } finally {
      setForgotLoading(false);
    }
  };

  if (pendingMfaEnroll) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <MfaEnrollmentCard
          pendingUser={pendingMfaEnroll.user}
          restrictedToken={pendingMfaEnroll.token}
          onCompleted={(completed) => {
            if (completed.accessToken && completed.user) {
              setPendingMfaEnroll(null);
              completeLoginRedirect(completed.accessToken, completed.user);
            }
          }}
          onCancel={() => {
            setPendingMfaEnroll(null);
            setServerError(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Card className="motion-safe:animate-fade-up space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-pill bg-orange-50 px-3 py-1 text-xs font-bold text-orange-800 dark:bg-orange-950/50 dark:text-brand-gold">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Connexion sécurisée FasoHoops.BF</span>
          </div>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            {mfaChallengeToken
              ? 'Vérification en deux étapes'
              : showForgot
                ? 'Mot de passe oublié'
                : 'Connexion'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {mfaChallengeToken
              ? 'Entrez le code à 6 chiffres de votre application TOTP ou un code de secours.'
              : showForgot
                ? 'Recevez un lien de réinitialisation par e-mail.'
                : 'Accédez directement à votre tableau de bord avec vos identifiants.'}
          </p>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
          >
            {serverError}
          </div>
        ) : null}

        {infoMessage ? (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            {infoMessage}
          </div>
        ) : null}

        {mfaChallengeToken ? (
          <form
            key="mfa-form"
            onSubmit={(e) => void onVerifyMfa(e)}
            className="space-y-4"
            noValidate
          >
            <Input
              key="mfa-code-input"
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
            {mocksEnabled ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Mode démo : utilisez le code <strong className="text-brand-orange">123456</strong>.
              </p>
            ) : null}
            <Button type="submit" className="w-full" loading={mfaSubmitting}>
              Valider le code
            </Button>
            <button
              type="button"
              className="w-full rounded-lg py-1 text-center text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
              onClick={() => {
                setMfaChallengeToken(null);
                setMfaCode('');
                setServerError(null);
              }}
            >
              Revenir à la connexion
            </button>
          </form>
        ) : showForgot ? (
          <form key="forgot-form" onSubmit={(e) => void onForgotSubmit(e)} className="space-y-4">
            <Input
              key="forgot-email-input"
              label="Votre adresse e-mail"
              type="email"
              placeholder="nom@exemple.bf"
              value={forgotEmail}
              onChange={(e) => {
                setForgotEmail(e.target.value);
              }}
              required
            />
            <Button type="submit" className="w-full" loading={forgotLoading}>
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Envoyer le lien de réinitialisation
            </Button>
            <button
              type="button"
              onClick={() => {
                setShowForgot(false);
                setServerError(null);
              }}
              className="w-full rounded-lg py-1 text-center text-xs font-semibold text-slate-600 hover:underline dark:text-slate-300"
            >
              Retour à la connexion
            </button>
          </form>
        ) : (
          <form
            key="login-form"
            onSubmit={(e) => void handleSubmit(onSubmit)(e)}
            className="space-y-4"
            noValidate
          >
            <Input
              key="login-email-input"
              label="Adresse e-mail"
              type="email"
              autoComplete="email"
              placeholder="nom@exemple.bf"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              key="login-password-input"
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <div className="flex items-center justify-between text-xs">
              <Link
                href={ROUTES.consentAccept}
                className="font-semibold text-slate-600 hover:text-brand-orange dark:text-slate-300"
              >
                Lien tuteur légal
              </Link>
              <button
                type="button"
                onClick={() => {
                  setShowForgot(true);
                  setServerError(null);
                }}
                className="rounded font-semibold text-brand-orange hover:underline"
              >
                Mot de passe oublié ?
              </button>
            </div>
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Se connecter
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Lock className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
              Redirection automatique vers votre espace (MFA TOTP requise pour les clubs).
            </p>
          </form>
        )}

        {mocksEnabled && !mfaChallengeToken && !showForgot ? (
          <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#0D111D]">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
              <span>Accès rapide démonstration (MSW)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setValue('email', acc.email, { shouldDirty: true, shouldValidate: false });
                    setValue('password', acc.pass, { shouldDirty: true, shouldValidate: false });
                    setServerError(null);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-brand-navy transition-colors hover:border-brand-orange hover:text-brand-orange dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-200"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <span>
            Pas encore de compte ?{' '}
            <Link href={ROUTES.register} className="font-bold text-brand-orange hover:underline">
              S&apos;inscrire
            </Link>
          </span>
          <Link href={ROUTES.players} className="font-semibold hover:text-brand-orange">
            <Badge tone="neutral">Explorer sans compte</Badge>
          </Link>
        </div>
      </Card>
    </div>
  );
}
