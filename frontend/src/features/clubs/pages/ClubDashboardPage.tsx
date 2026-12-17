'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { RequireValidatedClub } from '@/app/guards/RequireValidatedClub';
import { useAuthSession } from '@/app/providers';
import { fr } from '@/shared/i18n/fr';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';
import { createOfferSchema, type CreateOfferValues } from '../schemas/clubSchemas';

export default function ClubDashboardPage() {
  const { user } = useAuthSession();
  const [publishedTitles, setPublishedTitles] = useState<string[]>([]);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateOfferValues>({
    resolver: zodResolver(createOfferSchema),
    defaultValues: {
      position: 'POWER_FORWARD',
      level: 'PRO',
    },
  });

  const onSubmit = (values: CreateOfferValues) => {
    setPublishedTitles((prev) => [values.title, ...prev]);
    reset();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-sans text-2xl font-extrabold text-brand-navy dark:text-white">
              Espace Représentant Club
            </h1>
            {user?.validationStatus === 'APPROVED' ? (
              <Badge tone="success">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Club Homologué FEBBA
              </Badge>
            ) : (
              <Badge tone="gold">{fr.statuses.PENDING}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Gestion du recrutement, événements, demandes de licences et effectifs.
          </p>
        </div>
      </div>

      <RequireValidatedClub>
        <Card className="space-y-4">
          <h2 className="font-sans text-lg font-bold text-brand-navy dark:text-white">
            Publier une Offre de Recrutement
          </h2>
          <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4" noValidate>
            <Input
              label="Titre de l'offre"
              placeholder="Ex. Ailier Fort Senior Élite LNBB"
              error={errors.title?.message}
              {...register('title')}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                aria-label="Poste recherché"
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-surface-cardDark"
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
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-surface-cardDark"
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
                placeholder="Temps de jeu, conditions du club..."
                className="rounded-lg border border-slate-300 bg-white p-3 text-sm focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark"
                {...register('description')}
              />
              {errors.description ? (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errors.description.message}
                </p>
              ) : null}
            </div>
            <Button type="submit" loading={isSubmitting}>
              Publier l&apos;offre de recrutement
            </Button>
          </form>
        </Card>
      </RequireValidatedClub>

      <Card className="space-y-3">
        <h2 className="font-sans text-lg font-bold text-brand-navy dark:text-white">
          Mes Offres Publiées
        </h2>
        {publishedTitles.length === 0 ? (
          <p className="text-sm text-slate-500">Aucune offre publiée pour le moment.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {publishedTitles.map((title, index) => (
              <li
                key={`${title}-${String(index)}`}
                className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700"
              >
                {title}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
