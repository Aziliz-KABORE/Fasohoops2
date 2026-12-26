'use client';

import { CheckCircle2, Info, Lock, MapPin, Ruler, Save, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type {
  PlayerLevel,
  PlayerModerationStatus,
  PlayerOwnerUpdate,
  PlayerPosition,
  PlayerVisibilityBlocker,
} from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { resendEmailVerificationApi } from '@/features/auth/api/authApi';
import {
  useMyPlayerProfile,
  useRequestMyPlayerProfileReview,
  useUpdateMyPlayerProfile,
} from '@/features/players/hooks/useMyPlayerProfile';
import { ProfilePortfolioStudio } from '@/features/profile/components/ProfilePortfolioStudio';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

const POSITIONS: PlayerPosition[] = [
  'POINT_GUARD',
  'SHOOTING_GUARD',
  'SMALL_FORWARD',
  'POWER_FORWARD',
  'CENTER',
];

const LEVELS: PlayerLevel[] = ['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'SEMI_PRO', 'PRO'];

const POSITION_LABELS: Record<PlayerPosition, string> = {
  POINT_GUARD: 'Meneur',
  SHOOTING_GUARD: 'Arrière',
  SMALL_FORWARD: 'Ailier',
  POWER_FORWARD: 'Ailier fort',
  CENTER: 'Pivot',
};

const LEVEL_LABELS: Record<PlayerLevel, string> = {
  DEBUTANT: 'Débutant',
  INTERMEDIAIRE: 'Intermédiaire',
  AVANCE: 'Avancé',
  SEMI_PRO: 'Semi-professionnel',
  PRO: 'Professionnel',
};

const BLOCKER_LABELS: Record<PlayerVisibilityBlocker, string> = {
  EMAIL_VERIFICATION_REQUIRED: 'Vérifiez votre adresse e-mail pour poursuivre.',
  GUARDIAN_CONSENT_REQUIRED: 'Le consentement actif de votre tuteur est requis.',
  VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED:
    'Les conditions de visibilité ne sont pas encore établies par la réglementation FEBBA.',
};

const MODERATION_LABELS: Record<PlayerModerationStatus, string> = {
  PUBLISHED: 'Publié',
  HIDDEN: 'Masqué',
  APPEAL_REQUESTED: 'Appel enregistré',
  UNDER_REVIEW: 'En cours de réexamen',
  REJECTED: 'Rejeté',
  REINSTATED: 'Rétabli',
  REJECTION_CONFIRMED: 'Rejet confirmé',
};

const MODERATION_TONES: Record<PlayerModerationStatus, 'success' | 'danger' | 'gold' | 'neutral'> =
  {
    PUBLISHED: 'success',
    HIDDEN: 'danger',
    APPEAL_REQUESTED: 'gold',
    UNDER_REVIEW: 'gold',
    REJECTED: 'danger',
    REINSTATED: 'success',
    REJECTION_CONFIRMED: 'danger',
  };

const READ_ONLY_STATUSES: PlayerModerationStatus[] = [
  'HIDDEN',
  'APPEAL_REQUESTED',
  'UNDER_REVIEW',
  'REJECTED',
  'REJECTION_CONFIRMED',
];

function buildFormKey(
  id: string,
  moderationStatus: PlayerModerationStatus,
  position: string | null,
  level: string | null,
  heightCm: number | null,
  city: string | null,
  bio: string | null,
  goals: string[],
  visibilityRequested: boolean,
) {
  return JSON.stringify([
    id,
    moderationStatus,
    position,
    level,
    heightCm,
    city,
    bio,
    goals,
    visibilityRequested,
  ]);
}

export default function ProfileRoute() {
  const { user } = useAuthSession();
  const profile = useMyPlayerProfile(user?.role === 'PLAYER');
  const update = useUpdateMyPlayerProfile();
  const review = useRequestMyPlayerProfileReview();
  const [reviewReason, setReviewReason] = useState('');
  const [verificationPending, setVerificationPending] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    tone: 'success' | 'error';
    message: string;
  } | null>(null);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => {
      const value = data.get(name);
      return typeof value === 'string' ? value.trim() : '';
    };
    const positionValue = text('position');
    const levelValue = text('level');
    const heightValue = text('heightCm');
    const parsedHeight = Number(heightValue);
    const birthDateValue = text('birthDate');
    const goals = text('goals')
      .split('\n')
      .map((goal) => goal.trim())
      .filter(Boolean)
      .slice(0, 5);

    const payload: PlayerOwnerUpdate = {
      position: positionValue ? (positionValue as PlayerPosition) : null,
      level: levelValue ? (levelValue as PlayerLevel) : null,
      heightCm: heightValue && Number.isFinite(parsedHeight) ? parsedHeight : null,
      city: text('city') || null,
      bio: text('bio') || null,
      visibilityRequested: data.get('visibilityRequested') === 'on',
      goals,
    };
    if (birthDateValue) {
      payload.birthDate = birthDateValue;
    }

    update.reset();
    update.mutate(payload);
  }

  async function resendVerification() {
    if (!user?.email) return;
    setVerificationPending(true);
    setVerificationFeedback(null);
    try {
      const response = await resendEmailVerificationApi(user.email);
      setVerificationFeedback({ tone: 'success', message: response.message });
    } catch {
      setVerificationFeedback({
        tone: 'error',
        message: 'La demande est temporairement indisponible. Réessayez plus tard.',
      });
    } finally {
      setVerificationPending(false);
    }
  }

  if (!user) {
    return (
      <div role="status" className="mx-auto max-w-3xl px-4 py-10 text-sm text-slate-500">
        {fr.states.loadingSession}
      </div>
    );
  }

  if (user.role !== 'PLAYER') {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-2">
        <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand-orange/25 blur-3xl"
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{fr.roles[user.role]}</Badge>
                <Badge tone="gold">{fr.statuses[user.validationStatus]}</Badge>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white">{user.fullName}</h1>
              <p className="text-sm text-slate-300">
                Personnalisez votre photo, vos exploits et votre portfolio sportif sur FasoHoops.BF.
              </p>
            </div>
            <Link href={ROUTES.dashboard}>
              <Button
                variant="outline"
                size="sm"
                className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              >
                Retour au tableau de bord
              </Button>
            </Link>
          </div>
        </section>

        <ProfilePortfolioStudio userRole={user.role} showIdentityEditor />
      </div>
    );
  }

  if (profile.isLoading) {
    return (
      <div role="status" className="mx-auto max-w-4xl px-4 py-10 text-sm text-slate-500">
        Chargement de votre profil joueur…
      </div>
    );
  }

  if (profile.isError || !profile.data) {
    return (
      <div className="mx-auto max-w-4xl py-4">
        <div role="alert">
          <Card className="space-y-4 border-red-200 dark:border-red-900/60">
            <h1 className="text-xl font-extrabold text-brand-navy dark:text-white">
              Impossible de charger votre profil joueur
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {profile.isError ? mapToAppError(profile.error).message : fr.errors.generic}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void profile.refetch();
              }}
            >
              {fr.states.retry}
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  const player = profile.data;
  const readOnly = READ_ONLY_STATUSES.includes(player.moderationStatus);
  const updateError = update.isError ? mapToAppError(update.error) : null;
  const reviewError = review.isError ? mapToAppError(review.error) : null;
  const formKey = buildFormKey(
    player.id,
    player.moderationStatus,
    player.position,
    player.level,
    player.heightCm,
    player.city,
    player.bio,
    player.goals,
    player.visibilityRequested,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-2">
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Profil joueur privé
              </Badge>
              <Badge tone={player.visibilityStatus === 'VISIBLE' ? 'success' : 'neutral'}>
                Visibilité : {player.visibilityStatus === 'VISIBLE' ? 'visible' : 'non visible'}
              </Badge>
              <Badge tone={MODERATION_TONES[player.moderationStatus]}>
                Modération : {MODERATION_LABELS[player.moderationStatus]}
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {player.displayName}
            </h1>
            <p className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
              <span>{fr.statuses[player.accountValidationStatus]}</span>
              {player.city ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                    {player.city}
                  </span>
                </>
              ) : null}
              {player.position ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{POSITION_LABELS[player.position]}</span>
                </>
              ) : null}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                <Ruler className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                Informations sportives
              </h2>
              {readOnly ? <Badge tone="danger">Lecture seule</Badge> : null}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Ces informations restent privées. La demande de visibilité ne suffit pas à rendre le
              profil public ou visible par les recruteurs.
            </p>

            <form key={formKey} onSubmit={handleSubmit} className="space-y-5">
              <fieldset disabled={readOnly || update.isPending} className="space-y-5">
                <legend className="sr-only">Informations sportives</legend>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="player-position"
                      className="text-sm font-medium text-brand-navy dark:text-slate-200"
                    >
                      Poste
                    </label>
                    <select
                      id="player-position"
                      name="position"
                      defaultValue={player.position ?? ''}
                      className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-100"
                    >
                      <option value="">À préciser</option>
                      {POSITIONS.map((value) => (
                        <option key={value} value={value}>
                          {POSITION_LABELS[value]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="player-level"
                      className="text-sm font-medium text-brand-navy dark:text-slate-200"
                    >
                      Niveau
                    </label>
                    <select
                      id="player-level"
                      name="level"
                      defaultValue={player.level ?? ''}
                      className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-100"
                    >
                      <option value="">À préciser</option>
                      {LEVELS.map((value) => (
                        <option key={value} value={value}>
                          {LEVEL_LABELS[value]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label="Taille (cm)"
                    name="heightCm"
                    type="number"
                    min={80}
                    max={260}
                    defaultValue={player.heightCm ?? ''}
                  />

                  <Input
                    label="Ville"
                    name="city"
                    maxLength={100}
                    defaultValue={player.city ?? ''}
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Date de naissance (privée)"
                      name="birthDate"
                      type="date"
                      aria-describedby="birth-date-hint"
                    />
                    <p
                      id="birth-date-hint"
                      className="mt-1.5 text-xs text-slate-500 dark:text-slate-400"
                    >
                      Utilisée uniquement côté serveur pour appliquer les règles de protection des
                      mineurs. Elle n&apos;est jamais réaffichée ni exposée dans les réponses.
                      Laissez vide pour conserver la valeur déjà enregistrée.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="player-bio"
                    className="text-sm font-medium text-brand-navy dark:text-slate-200"
                  >
                    Présentation
                  </label>
                  <textarea
                    id="player-bio"
                    name="bio"
                    rows={4}
                    maxLength={2000}
                    defaultValue={player.bio ?? ''}
                    className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="player-goals"
                    className="text-sm font-medium text-brand-navy dark:text-slate-200"
                  >
                    Objectifs (un par ligne, 5 maximum)
                  </label>
                  <textarea
                    id="player-goals"
                    name="goals"
                    rows={4}
                    defaultValue={player.goals.join('\n')}
                    className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
                  />
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                  <input
                    name="visibilityRequested"
                    type="checkbox"
                    defaultChecked={player.visibilityRequested}
                    className="mt-1 h-4 w-4 accent-brand-orange"
                  />
                  <span className="text-slate-700 dark:text-slate-300">
                    Je demande la visibilité de mon profil lorsqu&apos;il sera admissible. Cette
                    demande ne rend pas le profil visible immédiatement.
                  </span>
                </label>

                {!readOnly ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="submit" variant="primary" loading={update.isPending}>
                      {!update.isPending ? <Save className="h-4 w-4" aria-hidden="true" /> : null}
                      Enregistrer mon profil
                    </Button>
                    {update.isSuccess ? (
                      <p
                        role="status"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Profil enregistré.
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </fieldset>

              {updateError ? (
                <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-400">
                  {updateError.message}
                </p>
              ) : null}
            </form>
          </Card>

          {!readOnly ? (
            <Card className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                <Info className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                Statut de vérification de l&apos;e-mail
              </h2>
              {player.emailVerified ? (
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  Votre adresse e-mail est vérifiée.
                </p>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Votre adresse e-mail n&apos;est pas encore vérifiée. Un lien de vérification
                    reste nécessaire pour poursuivre la mise en relation.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={verificationPending}
                    onClick={() => {
                      void resendVerification();
                    }}
                  >
                    Renvoyer le lien de vérification
                  </Button>
                  {verificationFeedback ? (
                    <p
                      role={verificationFeedback.tone === 'error' ? 'alert' : 'status'}
                      className={
                        verificationFeedback.tone === 'error'
                          ? 'text-sm text-red-700 dark:text-red-400'
                          : 'text-sm text-emerald-700 dark:text-emerald-400'
                      }
                    >
                      {verificationFeedback.message}
                    </p>
                  ) : null}
                </div>
              )}
            </Card>
          ) : null}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Lock className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Confidentialité &amp; visibilité
            </h2>
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm dark:bg-[#0D111D]">
              <p>
                <span className="text-slate-500 dark:text-slate-400">Visibilité :</span>{' '}
                <strong className="text-brand-navy dark:text-white">
                  {player.visibilityStatus === 'VISIBLE' ? 'Visible' : 'Non visible'}
                </strong>
              </p>
              <p>
                <span className="text-slate-500 dark:text-slate-400">Modération :</span>{' '}
                <strong className="text-brand-navy dark:text-white">
                  {MODERATION_LABELS[player.moderationStatus]}
                </strong>
              </p>
              <p>
                <span className="text-slate-500 dark:text-slate-400">Mise en relation :</span>{' '}
                <strong className="text-brand-navy dark:text-white">
                  {player.contactVisible ? 'Activée par le serveur' : 'Désactivée'}
                </strong>
              </p>
              <p>
                <span className="text-slate-500 dark:text-slate-400">Compte :</span>{' '}
                <strong className="break-all text-brand-navy dark:text-white">{user.email}</strong>
              </p>
            </div>

            {player.visibilityBlockers.length > 0 ? (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Conditions à remplir
                </h3>
                <ul
                  aria-label="Conditions à remplir"
                  className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300"
                >
                  {player.visibilityBlockers.map((blocker) => (
                    <li key={blocker}>{BLOCKER_LABELS[blocker]}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Aucune coordonnée personnelle, date de naissance ou catégorie d&apos;âge n&apos;est
              exposée dans les réponses publiques ou les projections. La décision de visibilité est
              toujours prise par le serveur.
            </p>

            <div className="flex flex-wrap gap-2">
              <Link href={ROUTES.guardianConsents}>
                <Button variant="outline" size="sm">
                  Consentements tuteur
                </Button>
              </Link>
              <Link href={ROUTES.dashboard}>
                <Button variant="ghost" size="sm">
                  Tableau de bord
                </Button>
              </Link>
            </div>
          </Card>

          {readOnly && player.rejectionReason ? (
            <Card className="space-y-2 border-red-200 bg-red-50/60 dark:border-red-900/60 dark:bg-red-950/20">
              <h2 className="text-base font-extrabold text-red-800 dark:text-red-300">
                Motif de la décision
              </h2>
              <p className="text-sm text-red-700 dark:text-red-300">{player.rejectionReason}</p>
            </Card>
          ) : null}

          {player.reviewRequestAllowed ? (
            <Card className="space-y-3">
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Demander un réexamen
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Votre profil est masqué ou rejeté. Vous pouvez transmettre un motif unique à
                l&apos;équipe de modération FEBBA.
              </p>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="player-review-reason"
                  className="text-sm font-medium text-brand-navy dark:text-slate-200"
                >
                  Motif de votre appel
                </label>
                <textarea
                  id="player-review-reason"
                  rows={4}
                  maxLength={1000}
                  value={reviewReason}
                  onChange={(event) => {
                    setReviewReason(event.target.value);
                  }}
                  className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
                />
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                loading={review.isPending}
                disabled={reviewReason.trim().length === 0}
                onClick={() => {
                  review.reset();
                  review.mutate(reviewReason.trim(), {
                    onSuccess: () => {
                      setReviewReason('');
                    },
                  });
                }}
              >
                Demander un réexamen
              </Button>
              {reviewError ? (
                <p role="alert" className="text-sm text-red-700 dark:text-red-400">
                  {reviewError.message}
                </p>
              ) : null}
              {review.isSuccess ? (
                <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
                  Votre demande a été enregistrée.
                </p>
              ) : null}
            </Card>
          ) : null}
        </div>
      </div>

      <ProfilePortfolioStudio userRole="PLAYER" showIdentityEditor={false} />
    </div>
  );
}
