'use client';

import { ArrowLeft, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { mapToAppError } from '@/api/http/errorMapper';
import { ROUTES } from '@/app/routes';
import { formatHeightCm } from '@/shared/lib/formatters';
import { getMinorContactLabel } from '@/shared/lib/minorPrivacy';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { usePlayerDetail } from '../hooks/usePlayersSearch';

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: player, isLoading, isError, error, refetch } = usePlayerDetail(id);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        <Skeleton className="h-36 w-full rounded-card" />
        <Skeleton className="h-56 w-full rounded-card" />
      </div>
    );
  }

  if (isError || !player) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <ErrorState
          message={error ? mapToAppError(error).message : 'Joueur introuvable.'}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <Link href={ROUTES.players}>
        <Button variant="ghost">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à l&apos;annuaire
        </Button>
      </Link>

      <Card className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-orange text-2xl font-bold text-white">
              {player.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-sans text-2xl font-extrabold text-brand-navy dark:text-white">
                  {player.fullName}
                </h1>
                {player.febbaLicensed ? (
                  <Badge tone="success">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Profil Certifié FEBBA
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {player.clubName ?? 'Agent libre'} · Licence :{' '}
                {player.licenseNumber ?? 'Non renseignée'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs dark:bg-[#0D111D] sm:grid-cols-4">
          <div>
            <span className="text-slate-400">Taille</span>
            <p className="mt-0.5 font-semibold text-brand-navy dark:text-white">
              {formatHeightCm(player.heightCm)}
            </p>
          </div>
          <div>
            <span className="text-slate-400">Poids</span>
            <p className="mt-0.5 font-semibold text-brand-navy dark:text-white">
              {player.weightKg ? `${String(player.weightKg)} kg` : '—'}
            </p>
          </div>
          <div>
            <span className="text-slate-400">Ville</span>
            <p className="mt-0.5 font-semibold text-brand-navy dark:text-white">{player.city}</p>
          </div>
          <div>
            <span className="text-slate-400">Nationalité</span>
            <p className="mt-0.5 font-semibold text-brand-navy dark:text-white">
              {player.nationality}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Biographie sportive
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {player.bio}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-slate-400">
              Coordonnées &amp; Protection
            </h2>
            {player.contactVisible ? (
              <div className="mt-3 space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  <span>{player.contactEmail ?? 'Non renseigné'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  <span>{player.contactPhone ?? 'Non renseigné'}</span>
                </p>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{getMinorContactLabel(false)}</span>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
