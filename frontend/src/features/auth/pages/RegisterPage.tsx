'use client';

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
import type { AuthUser, RegisterRequest } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { getPostLoginRedirect, readRedirectFromSearch, ROUTES } from '@/app/routes';
import { cn } from '@/shared/lib/cn';
import { zodResolver } from '@/shared/lib/zodResolver';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { registerApi } from '../api/authApi';
import { MfaEnrollmentCard } from '../components/MfaEnrollmentCard';
import { registerSchema, type RegisterFormValues } from '../schemas/authSchemas';

type RoleOption = {
  value: RegisterFormValues['role'];
  title: string;
  desc: string;
  help: string;
  step2Title: string;
  step2Subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailPlaceholder: string;
  step3Notice: string;
  icon: typeof Trophy;
};

const defaultRoleOption: RoleOption = {
  value: 'PLAYER',
  title: 'Joueur',
  desc: 'Créer mon profil sportif, partager mes stats et postuler aux essais.',
  help: 'Idéal pour tout joueur licencié ou en détection (U18, Espoir, Semi-Pro ou Élite).',
  step2Title: 'Profil sportif du joueur',
  step2Subtitle: 'Renseignez votre identité sportive pour être visible des recruteurs.',
  nameLabel: 'Nom complet du joueur',
  namePlaceholder: 'Ex. Amadou Ouédraogo',
  emailPlaceholder: 'amadou.ouedraogo@fasohoops.bf',
  step3Notice: 'Accès immédiat à votre tableau de bord joueur et à votre fiche sportive privée.',
  icon: Trophy,
};

// ADMIN n'est jamais proposé à l'inscription publique (attribution fédérale uniquement).
const roleOptions: RoleOption[] = [
  defaultRoleOption,
  {
    value: 'CLUB',
    title: 'Club',
    desc: 'Publier des offres de recrutement et gérer mes effectifs.',
    help: 'Soumis à homologation FEBBA avant de publier des offres ou consulter des dossiers.',
    step2Title: 'Fiche d’identification du club',
    step2Subtitle: 'Ces informations serviront à l’homologation fédérale FEBBA.',
    nameLabel: 'Nom officiel du club',
    namePlaceholder: 'Ex. AS Douanes Ouagadougou',
    emailPlaceholder: 'contact@asdouanes-basket.bf',
    step3Notice:
      'Pour la sécurité des recrutements, vous configurerez votre code TOTP (MFA) juste après création.',
    icon: Building2,
  },
  {
    value: 'COACH',
    title: 'Entraîneur',
    desc: 'Valoriser mes diplômes FIBA/FEBBA et encadrer des détections.',
    help: 'Réservé aux coachs certifiés souhaitant collaborer avec les clubs ou sélections.',
    step2Title: 'Parcours & certification d’entraîneur',
    step2Subtitle: 'Précisez votre niveau d’encadrement pour la vérification FEBBA.',
    nameLabel: 'Nom complet de l’entraîneur',
    namePlaceholder: 'Ex. Coach Issaka Sawadogo',
    emailPlaceholder: 'coach.sawadogo@fasohoops.bf',
    step3Notice: 'Votre dossier sera examiné par la direction technique FEBBA.',
    icon: ClipboardList,
  },
  {
    value: 'AGENT',
    title: 'Agent',
    desc: 'Accompagner et représenter des athlètes auprès des clubs.',
    help: 'Nécessite un agrément FEBBA ; accès aux dossiers mineurs uniquement via tuteur.',
    step2Title: 'Cabinet & agrément d’agent sportif',
    step2Subtitle: 'Renseignez votre structure et votre référence de licence.',
    nameLabel: 'Nom complet de l’agent',
    namePlaceholder: 'Ex. Salifou Béré',
    emailPlaceholder: 'salifou.bere@agence-hoops.bf',
    step3Notice: 'Soumis à validation fédérale FEBBA avant toute représentation officielle.',
    icon: Briefcase,
  },
  {
    value: 'GUARDIAN',
    title: 'Tuteur légal',
    desc: 'Invité par un joueur mineur ou gestion du consentement parental.',
    help: 'Aucune validation FEBBA requise : permet d’approuver ou révoquer la visibilité d’un mineur.',
    step2Title: 'Identité du parent ou tuteur légal',
    step2Subtitle: 'Vous pourrez accepter les invitations de joueurs mineurs dès votre connexion.',
    nameLabel: 'Nom complet du tuteur légal',
    namePlaceholder: 'Ex. Mariam Diallo',
    emailPlaceholder: 'mariam.diallo@famille.bf',
    step3Notice: 'Accès immédiat à votre espace Tuteur sans validation FEBBA requise.',
    icon: Shield,
  },
];

function toOptionalPositiveInt(raw: string | undefined): number | undefined {
  if (!raw || !raw.trim()) return undefined;
  const num = Number(raw.trim());
  return Number.isFinite(num) ? Math.trunc(num) : undefined;
}

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuthSession();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedRole, setSelectedRole] = useState<RegisterFormValues['role']>('PLAYER');
  const [showRoleHelp, setShowRoleHelp] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingMfaEnroll, setPendingMfaEnroll] = useState<{
    token: string;
    user: AuthUser;
  } | null>(null);

  const activeMeta = roleOptions.find((r) => r.value === selectedRole) ?? defaultRoleOption;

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
      position: '',
      level: '',
      heightCm: '',
      clubName: '',
      league: '',
      registrationNumber: '',
      certificationLevel: '',
      experienceYears: '',
      specialty: '',
      agencyName: '',
      licenseNumber: '',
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
    setServerError(null);
    const valid = await trigger(['fullName', 'email', 'city']);
    if (valid) {
      setStep(3);
    }
  };

  const finishAndRedirect = (accessToken: string, user: AuthUser) => {
    setSession(accessToken, user);
    const from =
      typeof window !== 'undefined' ? readRedirectFromSearch(window.location.search) : null;
    router.replace(getPostLoginRedirect(user, from));
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const payload: RegisterRequest = {
        role: values.role,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        city: values.city.trim(),
        password: values.password,
      };

      if (values.role === 'PLAYER') {
        if (values.position) payload.position = values.position;
        if (values.level) payload.level = values.level;
        const h = toOptionalPositiveInt(values.heightCm);
        if (h !== undefined && h >= 80 && h <= 260) payload.heightCm = h;
      } else if (values.role === 'CLUB') {
        payload.clubName = values.clubName?.trim() || values.fullName.trim();
        if (values.league?.trim()) payload.league = values.league.trim();
        if (values.registrationNumber?.trim()) {
          payload.registrationNumber = values.registrationNumber.trim();
        }
      } else if (values.role === 'COACH') {
        if (values.certificationLevel?.trim()) {
          payload.certificationLevel = values.certificationLevel.trim();
        }
        const exp = toOptionalPositiveInt(values.experienceYears);
        if (exp !== undefined && exp >= 0) payload.experienceYears = exp;
        if (values.specialty?.trim()) payload.specialty = values.specialty.trim();
      } else if (values.role === 'AGENT') {
        if (values.agencyName?.trim()) payload.agencyName = values.agencyName.trim();
        if (values.licenseNumber?.trim()) payload.licenseNumber = values.licenseNumber.trim();
      }

      const data = await registerApi(payload);
      if (data.mfaEnrollmentRequired && data.accessToken && data.user) {
        setPendingMfaEnroll({ token: data.accessToken, user: data.user });
        return;
      }
      if (data.accessToken && data.user) {
        finishAndRedirect(data.accessToken, data.user);
      }
    } catch (err) {
      setServerError(mapToAppError(err).message);
    }
  };

  if (pendingMfaEnroll) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <MfaEnrollmentCard
          pendingUser={pendingMfaEnroll.user}
          restrictedToken={pendingMfaEnroll.token}
          onCompleted={(completed) => {
            if (completed.accessToken && completed.user) {
              finishAndRedirect(completed.accessToken, completed.user);
            }
          }}
        />
      </div>
    );
  }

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
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge tone="gold">Étape {step} / 3</Badge>
          {step > 1 ? <Badge tone="orange">Profil : {activeMeta.title}</Badge> : null}
        </div>
        <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
          {step === 1
            ? 'Quel est votre profil basketball ?'
            : step === 2
              ? activeMeta.step2Title
              : 'Sécurisez votre compte'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {step === 2
            ? activeMeta.step2Subtitle
            : 'Rejoignez l’écosystème officiel du basketball burkinabè.'}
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
              label={activeMeta.nameLabel}
              placeholder={activeMeta.namePlaceholder}
              error={errors.fullName?.message}
              {...register('fullName')}
            />
            <Input
              label="Adresse e-mail"
              type="email"
              placeholder={activeMeta.emailPlaceholder}
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Ville"
              placeholder="Ouagadougou"
              error={errors.city?.message}
              {...register('city')}
            />

            {selectedRole === 'PLAYER' ? (
              <div className="grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-position"
                    className="text-sm font-medium text-brand-navy dark:text-slate-200"
                  >
                    Poste principal
                  </label>
                  <select
                    id="reg-position"
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-brand-navy dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-100"
                    {...register('position')}
                  >
                    <option value="">À préciser</option>
                    <option value="POINT_GUARD">Meneur (PG)</option>
                    <option value="SHOOTING_GUARD">Arrière (SG)</option>
                    <option value="SMALL_FORWARD">Ailier (SF)</option>
                    <option value="POWER_FORWARD">Ailier Fort (PF)</option>
                    <option value="CENTER">Pivot (C)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-level"
                    className="text-sm font-medium text-brand-navy dark:text-slate-200"
                  >
                    Niveau sportif
                  </label>
                  <select
                    id="reg-level"
                    className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-brand-navy dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-100"
                    {...register('level')}
                  >
                    <option value="">À préciser</option>
                    <option value="DEBUTANT">Débutant</option>
                    <option value="INTERMEDIAIRE">Espoir</option>
                    <option value="AVANCE">Avancé / U18</option>
                    <option value="SEMI_PRO">Semi-Pro</option>
                    <option value="PRO">Pro / Élite</option>
                  </select>
                </div>
                <Input
                  label="Taille (cm, optionnel)"
                  type="number"
                  min={80}
                  max={260}
                  placeholder="188"
                  {...register('heightCm')}
                />
              </div>
            ) : selectedRole === 'CLUB' ? (
              <div className="grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
                <Input
                  label="Ligue / Division (optionnel)"
                  placeholder="Ex. LNBB Élite, Division 2"
                  {...register('league')}
                />
                <Input
                  label="N° d’affiliation FEBBA (optionnel)"
                  placeholder="Ex. FEBBA-CLUB-2026-042"
                  {...register('registrationNumber')}
                />
              </div>
            ) : selectedRole === 'COACH' ? (
              <div className="grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-3">
                <Input
                  label="Diplôme / Niveau FIBA"
                  placeholder="Ex. FIBA Niveau 1"
                  {...register('certificationLevel')}
                />
                <Input
                  label="Années d’expérience"
                  type="number"
                  min={0}
                  max={70}
                  placeholder="5"
                  {...register('experienceYears')}
                />
                <Input
                  label="Spécialité"
                  placeholder="Ex. Formation U18"
                  {...register('specialty')}
                />
              </div>
            ) : selectedRole === 'AGENT' ? (
              <div className="grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
                <Input
                  label="Agence / Cabinet (optionnel)"
                  placeholder="Ex. Faso Hoops Management"
                  {...register('agencyName')}
                />
                <Input
                  label="N° d’agrément / licence (optionnel)"
                  placeholder="Ex. AGT-FEBBA-2026"
                  {...register('licenseNumber')}
                />
              </div>
            ) : (
              <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                En tant que tuteur légal, aucune validation FEBBA n&apos;est requise : vous
                accéderez directement à votre espace de gestion des consentements mineurs.
              </p>
            )}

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
            <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-[#0D111D] dark:text-slate-300">
              <p className="font-semibold text-brand-navy dark:text-white">
                {activeMeta.step3Notice}
              </p>
              <p>
                Conseil sécurité : combinez lettres majuscules, minuscules et chiffres pour protéger
                votre compte FasoHoops.BF.
              </p>
            </div>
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
