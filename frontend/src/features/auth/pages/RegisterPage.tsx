'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Building2, ClipboardList, Shield, Trophy } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { getHomeRouteForRole, ROUTES } from '@/app/routes';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { registerApi } from '../api/authApi';
import { registerSchema, type RegisterFormValues } from '../schemas/authSchemas';

const roleOptions = [
  {
    value: 'PLAYER' as const,
    title: 'Joueur',
    desc: 'Je veux créer mon profil et être recruté',
    icon: Trophy,
  },
  {
    value: 'CLUB' as const,
    title: 'Club',
    desc: 'Je recrute des joueurs pour mon équipe',
    icon: Building2,
  },
  {
    value: 'COACH' as const,
    title: 'Entraîneur',
    desc: 'Je cherche un poste ou je propose mes services',
    icon: ClipboardList,
  },
  {
    value: 'AGENT' as const,
    title: 'Agent',
    desc: 'Je gère un portefeuille de joueurs',
    icon: Briefcase,
  },
  {
    value: 'GUARDIAN' as const,
    title: 'Tuteur',
    desc: 'Je gère le consentement d’un joueur mineur',
    icon: Shield,
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuthSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'PLAYER',
      city: 'Ouagadougou',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const data = await registerApi(values);
      if (data.accessToken && data.user) {
        setSession(data.accessToken, data.user);
        router.replace(getHomeRouteForRole(data.user.role));
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-center justify-center gap-3">
        {[1, 2, 3].map((num) => (
          <span
            key={num}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold',
              step === num
                ? 'bg-brand-orange text-white'
                : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
            )}
          >
            {num}
          </span>
        ))}
      </div>

      <div className="mb-6 text-center">
        <h1 className="font-sans text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
          {step === 1
            ? 'Quel est votre profil ?'
            : step === 2
              ? 'Vos informations'
              : 'Sécurité du compte'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Étape {step}/3 — Inscription sur FasoHoops.BF
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate>
        {step === 1 ? (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {roleOptions.map((item) => {
                const Icon = item.icon;
                const active = selectedRole === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => {
                      setValue('role', item.value);
                    }}
                    className={cn(
                      'flex flex-col items-start rounded-card border p-5 text-left transition-all',
                      active
                        ? 'border-brand-orange bg-orange-50/60 shadow-sm dark:bg-orange-950/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-surface-cardDark',
                    )}
                  >
                    <Icon className="h-6 w-6 text-brand-orange" aria-hidden="true" />
                    <span className="mt-3 font-sans text-base font-bold text-brand-navy dark:text-white">
                      {item.title}
                    </span>
                    <span className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={() => {
                  setStep(2);
                }}
              >
                Continuer
              </Button>
            </div>
          </div>
        ) : step === 2 ? (
          <Card className="space-y-4">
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
                Retour
              </Button>
              <Button
                type="button"
                onClick={() => {
                  setStep(3);
                }}
              >
                Continuer
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="space-y-4">
            <Input
              label="Mot de passe (10 caractères minimum)"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <div className="flex justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStep(2);
                }}
              >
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
        <Link href={ROUTES.login} className="font-semibold text-brand-orange hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
