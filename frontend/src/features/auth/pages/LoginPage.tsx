'use client';

import {
  ArrowRight,
  Briefcase,
  Building2,
  ClipboardList,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { AuthUser, UserRole } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import {
  getHomeRouteForRole,
  getPostLoginRedirect,
  readRedirectFromSearch,
  ROUTES,
} from '@/app/routes';
import { cn } from '@/shared/lib/cn';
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
  { label: 'Admin FEBBA (MFA)', email: 'admin@febba.bf', pass: 'fasohoops-demo' },
];

const loginProfileMeta: Record<
  UserRole,
  {
    label: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    securityNote: string;
    destinationLabel: string;
    icon: typeof Trophy;
  }
> = {
  PLAYER: {
    label: 'Joueur',
    subtitle: 'Accédez à votre fiche sportive privée, vos offres et vos événements.',
    emailLabel: 'Adresse e-mail du joueur',
    emailPlaceholder: 'amadou.ouedraogo@fasohoops.bf',
    securityNote:
      'Connexion directe par mot de passe. Redirection vers votre tableau de bord Joueur.',
    destinationLabel: 'Tableau de bord Joueur',
    icon: Trophy,
  },
  CLUB: {
    label: 'Club',
    subtitle: 'Pilotez vos effectifs, offres de recrutement et candidatures reçues.',
    emailLabel: 'E-mail officiel du club',
    emailPlaceholder: 'contact@club-basket.bf',
    securityNote:
      'Double authentification (MFA TOTP) obligatoire pour protéger les accès recrutement du club.',
    destinationLabel: 'Espace Représentant Club',
    icon: Building2,
  },
  COACH: {
    label: 'Entraîneur',
    subtitle: 'Gérez vos séances de détection et suivez les joueurs homologués.',
    emailLabel: 'Adresse e-mail de l’entraîneur',
    emailPlaceholder: 'coach.sawadogo@fasohoops.bf',
    securityNote:
      'Les actions sur les effectifs nécessitent la validation FEBBA (statut APPROVED).',
    destinationLabel: 'Espace Entraîneur',
    icon: ClipboardList,
  },
  AGENT: {
    label: 'Agent',
    subtitle: 'Suivez vos joueurs mandatés et vos échanges avec les clubs.',
    emailLabel: 'Adresse e-mail de l’agent',
    emailPlaceholder: 'agent@cabinet-hoops.bf',
    securityNote: 'Accès encadré par l’agrément fédéral FEBBA.',
    destinationLabel: 'Espace Agent Sportif',
    icon: Briefcase,
  },
  GUARDIAN: {
    label: 'Tuteur légal',
    subtitle: 'Accordez, consultez ou révoquez le consentement d’un joueur mineur.',
    emailLabel: 'Adresse e-mail du parent / tuteur',
    emailPlaceholder: 'tuteur.diallo@famille.bf',
    securityNote:
      'Aucune validation FEBBA requise pour gérer les consentements sous votre tutelle.',
    destinationLabel: 'Espace Consentements Tuteur',
    icon: Shield,
  },
  ADMIN: {
    label: 'Admin FEBBA',
    subtitle: 'Homologuez les clubs/coachs/agents et suivez l’évolution de la plateforme.',
    emailLabel: 'E-mail administrateur FEBBA',
    emailPlaceholder: 'admin@febba.bf',
    securityNote: 'Session MFA (code TOTP à 6 chiffres) strictement requise pour le back-office.',
    destinationLabel: 'Administration & Pilotage FEBBA',
    icon: ShieldAlert,
  },
};

const loginProfiles: UserRole[] = ['PLAYER', 'CLUB', 'COACH', 'AGENT', 'GUARDIAN', 'ADMIN'];

export default function LoginPage() {
  const router = useRouter();
  const { setSession } = useAuthSession();
  const [selectedProfile, setSelectedProfile] = useState<UserRole>('PLAYER');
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

  const profileConfig = loginProfileMeta[selectedProfile];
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

  const completeLoginRedirect = (accessToken: string, user: AuthUser) => {
    setSession(accessToken, user);
    const from =
      typeof window !== 'undefined' ? readRedirectFromSearch(window.location.search) : null;
    router.replace(getPostLoginRedirect(user, from));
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
    <div className="mx-auto max-w-xl px-4 py-10">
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
                : `Connexion — ${profileConfig.label}`}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {mfaChallengeToken
              ? 'Entrez le code à 6 chiffres de votre application TOTP ou un code de secours.'
              : showForgot
                ? 'Recevez un lien de réinitialisation par e-mail.'
                : profileConfig.subtitle}
          </p>
        </div>

        {!mfaChallengeToken && !showForgot ? (
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Choisissez votre espace de connexion
            </p>
            <div
              role="tablist"
              aria-label="Profil de connexion"
              className="grid grid-cols-3 gap-1.5 sm:grid-cols-6"
            >
              {loginProfiles.map((roleKey) => {
                const meta = loginProfileMeta[roleKey];
                const Icon = meta.icon;
                const active = selectedProfile === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedProfile(roleKey);
                      setServerError(null);
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-[11px] font-bold transition-all',
                      active
                        ? 'border-brand-orange bg-orange-50 text-brand-orange shadow-sm dark:bg-orange-950/40 dark:text-brand-gold'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-300',
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-300">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
          <div className="space-y-0.5">
            <p>{profileConfig.securityNote}</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Destination : <strong>{profileConfig.destinationLabel}</strong> (
              {getHomeRouteForRole(selectedProfile)})
            </p>
          </div>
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
              placeholder={profileConfig.emailPlaceholder}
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
            <div className="space-y-1">
              <Input
                key="login-email-input"
                label="Adresse e-mail"
                type="email"
                autoComplete="email"
                placeholder={profileConfig.emailPlaceholder}
                error={errors.email?.message}
                {...register('email')}
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {profileConfig.emailLabel}
              </p>
            </div>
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
              {selectedProfile === 'GUARDIAN' ? (
                <Link
                  href={ROUTES.consentAccept}
                  className="font-semibold text-brand-navy hover:underline dark:text-slate-200"
                >
                  J&apos;ai un lien d&apos;invitation tuteur
                </Link>
              ) : (
                <span />
              )}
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
