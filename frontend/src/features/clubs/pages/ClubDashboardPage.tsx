'use client';

import { ArrowRight, Briefcase, CreditCard, Lock, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { API_BASE } from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import { mapToAppError } from '@/api/http/errorMapper';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { zodResolver } from '@/shared/lib/zodResolver';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { createOfferSchema, type CreateOfferValues } from '../schemas/clubSchemas';

export default function ClubDashboardPage() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);
  const [publishedTitles, setPublishedTitles] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateOfferValues>({
    resolver: zodResolver(createOfferSchema),
    defaultValues: {
      position: 'POWER_FORWARD',
      level: 'PRO',
    },
  });

  const onSubmit = async (values: CreateOfferValues) => {
    if (!capabilities.canPublishOffers) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await axiosClient.post(`${API_BASE}/clubs/offers`, {
        title: values.title,
        position: values.position,
        level: values.level,
        description: values.description,
      });
      setPublishedTitles((prev) => [values.title, ...prev]);
      reset();
    } catch (err) {
      setSubmitError(mapToAppError(err).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
              Espace Représentant Club
            </h1>
            <Badge
              tone={
                capabilities.isApproved ? 'success' : capabilities.isRejected ? 'danger' : 'gold'
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {user ? fr.statuses[user.validationStatus] : fr.statuses.PENDING}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Gestion du recrutement, événements, demandes de licences et effectifs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={ROUTES.subscriptions}>
            <Button variant="ghost" size="sm">
              <CreditCard className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              Abonnements &amp; Tarifs
            </Button>
          </Link>
          {capabilities.canMutate ? (
            <>
              <Link href={ROUTES.clubTeams}>
                <Button variant="outline" size="sm">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Gérer les équipes
                </Button>
              </Link>
              <Link href={ROUTES.clubOffers}>
                <Button variant="secondary" size="sm">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                  Pipeline candidats
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" disabled>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Équipes verrouillées
              </Button>
              <Button variant="secondary" size="sm" disabled>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Pipeline verrouillé
              </Button>
            </>
          )}
        </div>
      </div>

      <AccountStatusBanner
        user={user}
        pendingMessage="Votre club est en attente d’homologation par la FEBBA. La publication d’offres de recrutement et l’accès aux profils de joueurs mineurs sont désactivés jusqu’à validation."
        approvedMessage="Votre club est homologué : vous pouvez publier des offres, gérer vos équipes et consulter les candidatures."
      />

      {/* Offer Publishing Section */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Publier une Offre de Recrutement
          </h2>
          {!capabilities.canPublishOffers ? (
            <Badge tone="danger">
              <Lock className="h-3 w-3" aria-hidden="true" />
              Publication désactivée
            </Badge>
          ) : null}
        </div>

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4" noValidate>
          <Input
            label="Titre de l'offre"
            placeholder="Ex. Ailier Fort Senior Élite LNBB"
            disabled={!capabilities.canPublishOffers}
            error={errors.title?.message}
            {...register('title')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              aria-label="Poste recherché"
              disabled={!capabilities.canPublishOffers}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-surface-cardDark"
              {...register('position')}
            >
              <option value="POINT_GUARD">Meneur</option>
              <option value="SHOOTING_GUARD">Arrière</option>
              <option value="SMALL_FORWARD">Ailier</option>
              <option value="POWER_FORWARD">Ailier Fort</option>
              <option value="CENTER">Pivot</option>
            </select>
            <select
              aria-label="Niveau requis"
              disabled={!capabilities.canPublishOffers}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-surface-cardDark"
              {...register('level')}
            >
              <option value="DEBUTANT">Débutant</option>
              <option value="INTERMEDIAIRE">Espoir</option>
              <option value="AVANCE">U18 / Avancé</option>
              <option value="SEMI_PRO">Semi-Pro</option>
              <option value="PRO">Pro / Élite</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="offer-desc"
              className="text-sm font-medium text-brand-navy dark:text-slate-200"
            >
              Description du profil recherché
            </label>
            <textarea
              id="offer-desc"
              rows={3}
              disabled={!capabilities.canPublishOffers}
              placeholder="Temps de jeu, conditions du club..."
              className="rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-brand-orange focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-600 dark:bg-surface-cardDark"
              {...register('description')}
            />
            {errors.description ? (
              <p role="alert" className="text-xs font-medium text-red-600">
                {errors.description.message}
              </p>
            ) : null}
          </div>
          <Button type="submit" loading={isSubmitting} disabled={!capabilities.canPublishOffers}>
            {capabilities.canPublishOffers
              ? "Publier l'offre de recrutement"
              : 'Publication bloquée (homologation requise)'}
          </Button>
        </form>
      </Card>

      {/* Minor Protection & U18 Access Gate */}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Détection &amp; Effectifs Mineurs (U16 / U18)
          </h2>
          <Badge tone={capabilities.canAccessMinors ? 'success' : 'danger'}>
            {capabilities.canAccessMinors ? 'Accès autorisé' : 'Accès mineurs bloqué'}
          </Badge>
        </div>

        {capabilities.canAccessMinors ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-[#0D111D]">
            <p className="text-slate-600 dark:text-slate-300">
              Consultez les joueurs U18 disposant d&apos;un consentement tuteur actif dans votre
              effectif ou l&apos;annuaire.
            </p>
            <Link href={ROUTES.clubTeams}>
              <Button variant="outline" size="sm">
                Ouvrir les effectifs U18
              </Button>
            </Link>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Aucun accès aux profils ou effectifs de joueurs mineurs n&apos;est autorisé tant que
              le club n&apos;est pas homologué par la FEBBA.
            </span>
          </div>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Mes Offres Publiées
          </h2>
          <Link
            href={ROUTES.players}
            className="text-xs font-bold text-brand-orange hover:underline"
          >
            Rechercher des joueurs →
          </Link>
        </div>
        {publishedTitles.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune offre publiée pour le moment.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {publishedTitles.map((title, index) => (
              <li
                key={`${title}-${String(index)}`}
                className="rounded-xl border border-slate-200 px-3 py-2 font-semibold dark:border-slate-700"
              >
                {title}
              </li>
            ))}
          </ul>
        )}
        {submitError ? <p className="mt-2 text-sm text-red-600">{submitError}</p> : null}
      </Card>
    </div>
  );
}
