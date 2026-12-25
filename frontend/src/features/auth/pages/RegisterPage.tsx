'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  ClipboardList,
  HelpCircle,
  Shield,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type KeyboardEvent } from 'react';
import { useForm } from 'react-hook-form';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { getPostLoginRedirect, readRedirectFromSearch, ROUTES } from '@/app/routes';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { registerApi } from '../api/authApi';
import { registerSchema, type RegisterFormValues } from '../schemas/authSchemas';

// ADMIN n'est jamais proposé à l'inscription publique (attribution fédérale uniquement).
const roleOptions: Array<{
  value: RegisterFormValues['role'];
  title: string;
  desc: string;
  help: string;
  icon: typeof Trophy;
}> = [
  {
    value: 'PLAYER',
    title: 'Joueur',
    desc: 'Créer mon profil sportif, partager mes stats et postuler aux essais.',
    help: 'Idéal pour tout joueur licencié ou en détection (U18, Espoir, Semi-Pro ou Élite).',
    icon: Trophy,
  },
  {
    value: 'CLUB',
    title: 'Club',
    desc: 'Publier des offres de recrutement et gérer mes effectifs.',
    help: 'Soumis à homologation FEBBA avant de publier des offres ou consulter des dossiers.',
    icon: Building2,
  },
  {
    value: 'COACH',
    title: 'Entraîneur',
    desc: 'Valoriser mes diplômes FIBA/FEBBA et encadrer des détections.',
    help: 'Réservé aux coachs certifiés souhaitant collaborer avec les clubs ou sélections.',
    icon: ClipboardList,
  },
  {
    value: 'AGENT',
    title: 'Agent',
    desc: 'Accompagner et représenter des athlètes auprès des clubs.',
    help: 'Nécessite un agrément FEBBA ; accès aux dossiers mineurs uniquement via tuteur.',
    icon: Briefcase,
  },
  {
    value: 'GUARDIAN',
    title: 'Tuteur légal',
    desc: 'Invité par un joueur mineur ou gestion du consentement parental.',
    help: 'Aucune validation FEBBA requise : permet d’approuver ou révoquer la visibilité d’un mineur.',
    icon: Shield,
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuthSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRole, setSelectedRole] = useState<RegisterFormValues['role']>('PLAYER');
  const [showRoleHelp, setShowRoleHelp] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'PLAYER',
      city: 'Ouagadougou',
      fullName: '',
      email: '',
      password: '',
    },
  });

  const handleRoleSelect = (role: RegisterFormValues['role']) => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const handleRadioKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = roleOptions[(index + 1) % roleOptions.length];
      if (next) handleRoleSelect(next.value);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = roleOptions[(index - 1 + roleOptions.length) % roleOptions.length];
      if (prev) handleRoleSelect(prev.value);
    }
  };

  const handleNextToSecurity = async () => {
    const valid = await trigger(['fullName', 'email', 'city']);
    if (valid) {
      setStep(3);
    }
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const data = await registerApi(values);
      if (data.accessToken && data.user) {
        setSession(data.accessToken, data.user);
        const from =
          typeof window !== 'undefined' ? readRedirectFromSearch(window.location.search) : null;
        router.replace(getPostLoginRedirect(data.user, from));
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-center justify-center gap-3">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center gap-3">
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold transition-colors',
                step === num
                  ? 'bg-brand-orange text-white shadow-glow'
                  : step > num
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
              )}
            >
              {step > num ? <Check className="h-4 w-4" aria-hidden="true" /> : num}
            </span>
            {num < 3 ? (
              <span
                className={cn(
                  'h-1 w-8 rounded-full sm:w-12',
                  step > num ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800',
                )}
              />
            ) : null}
          </div>
        ))}
      </div>

      <div className="mb-6 space-y-2 text-center">
        <Badge tone="gold">Étape {step} / 3</Badge>
        <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
          {step === 1
            ? 'Quel est votre profil basketball ?'
            : step === 2
              ? 'Vos coordonnées sportives'
              : 'Sécurisez votre compte'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Rejoignez l&apos;écosystème officiel du basketball burkinabè.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate>
        {step === 1 ? (
          <div className="motion-safe:animate-fade-up space-y-5">
            <div
              role="radiogroup"
              aria-label="Sélection du profil utilisateur"
              className="grid gap-3 sm:grid-cols-2"
            >
              {roleOptions.map((item, idx) => {
                const Icon = item.icon;
                const active = selectedRole === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      handleRoleSelect(item.value);
                    }}
                    onKeyDown={(e) => {
                      handleRadioKeyDown(e, idx);
                    }}
                    className={cn(
                      'flex flex-col items-start rounded-card border p-5 text-left transition-all duration-ui focus-visible:ring-2 focus-visible:ring-brand-orange',
                      active
                        ? 'border-brand-orange bg-orange-50/70 shadow-card dark:bg-orange-950/25'
                        : 'border-slate-200 bg-white hover:border-brand-orange/40 dark:border-slate-800 dark:bg-surface-cardDark',
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <div className="rounded-xl bg-orange-100/80 p-2.5 text-brand-orange dark:bg-orange-950/60">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border-2',
                          active
                            ? 'border-brand-orange bg-brand-orange text-white'
                            : 'border-slate-300 dark:border-slate-600',
                        )}
                      >
                        {active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                    </div>
                    <span className="mt-3 text-base font-extrabold text-brand-navy dark:text-white">
                      {item.title}
                    </span>
                    <span className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {item.desc}
                    </span>
                    <span className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                      {item.help}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                aria-expanded={showRoleHelp}
                onClick={() => {
                  setShowRoleHelp((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-brand-orange hover:underline"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                Je ne sais pas quel profil choisir
              </button>

              <Button
                type="button"
                size="lg"
                onClick={() => {
                  setStep(2);
                }}
              >
                Continuer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>

            {showRoleHelp ? (
              <Card className="space-y-2 border-orange-200 bg-orange-50/50 text-xs leading-relaxed text-slate-700 dark:border-orange-900/40 dark:bg-[#0D111D] dark:text-slate-300">
                <p className="font-bold text-brand-navy dark:text-white">
                  Guide rapide pour choisir votre profil :
                </p>
                <ul className="space-y-1">
                  <li>
                    <strong>Joueur :</strong> vous pratiquez le basketball et souhaitez être visible
                    ou participer aux détections.
                  </li>
                  <li>
                    <strong>Tuteur légal :</strong> vous êtes parent ou tuteur d&apos;un joueur
                    mineur (vous pouvez aussi valider directement via votre lien d&apos;invitation).
                  </li>
                  <li>
                    <strong>Club / Entraîneur / Agent :</strong> profils professionnels soumis à
                    validation FEBBA avant toute action de recrutement.
                  </li>
                </ul>
              </Card>
            ) : null}
          </div>
        ) : step === 2 ? (
          <Card className="motion-safe:animate-fade-up space-y-4">
            <Input
              label="Nom complet ou nom du club"
              placeholder="Ex. Amadou Ouédraogo"
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Adresse e-mail"
              type="email"
              placeholder="amadou@fasohoops.bf"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Ville"
              placeholder="Ouagadougou"
              error={errors.city?.message}
              {...register('city')}
            />
            <div className="flex justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep(1);
                }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour
              </Button>
              <Button
                type="button"
                onClick={() => {
                  void handleNextToSecurity();
                }}
              >
                Continuer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="motion-safe:animate-fade-up space-y-4">
            <Input
              label="Mot de passe (10 caractères minimum)"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-[#0D111D] dark:text-slate-300">
              Conseil sécurité : combinez lettres majuscules, minuscules et chiffres pour protéger
              votre licence FEBBA.
            </p>
            <div className="flex justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep(2);
                }}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour
              </Button>
              <Button type="submit" loading={isSubmitting}>
                Créer mon compte
              </Button>
            </div>
          </Card>
        )}
      </form>

      <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
        Déjà inscrit ?{' '}
        <Link href={ROUTES.login} className="font-bold text-brand-orange hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
