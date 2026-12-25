'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, CheckCircle2, ExternalLink, MessageSquare, Users } from 'lucide-react';
import Link from 'next/link';
import type { ApplicationStage } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { clubPlatformApi } from '@/api/platform/platformApi';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { LEVEL_LABELS, POSITION_LABELS } from '@/shared/data/showcaseData';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Skeleton } from '@/shared/ui/Skeleton';

const STAGE_LABEL: Record<ApplicationStage, string> = {
  NEW: 'Nouveau',
  SHORTLISTED: 'Présélectionné',
  TRIAL_INVITED: 'Convocation essai',
  REJECTED: 'Non retenu',
};

function ClubOffersContent() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const capabilities = getStatusCapabilities(user);

  const { data: offers = [], isLoading: loadingOffers } = useQuery({
    queryKey: ['club-my-offers', user?.id],
    queryFn: () => clubPlatformApi.listOffers({ clubId: user?.id }),
    enabled: Boolean(user?.id),
  });

  const { data: candidates = [], isLoading: loadingApps } = useQuery({
    queryKey: ['club-received-applications', user?.id],
    queryFn: () => clubPlatformApi.listReceivedApplications(),
    enabled: Boolean(user?.id),
  });

  const stageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: ApplicationStage }) =>
      clubPlatformApi.updateApplicationStage(id, stage),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['club-received-applications'] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="orange">Pipeline Recrutement</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Offres &amp; Candidatures du club
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Suivez vos offres publiées en base et convoquez les joueurs présélectionnés.
          </p>
        </div>

        <Link href={ROUTES.clubDashboard}>
          <Button variant="primary" size="sm">
            Tableau de bord club
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      <AccountStatusBanner user={user} />

      {loadingOffers ? (
        <Skeleton className="h-36 w-full rounded-2xl" />
      ) : offers.length === 0 ? (
        <Card className="p-5 text-sm text-slate-600 dark:text-slate-300">
          Vous n&apos;avez pas encore publié d&apos;offre de recrutement.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {offers.map((offer) => (
            <Card key={offer.id} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="gold">{LEVEL_LABELS[offer.level]}</Badge>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {offer.applicantsCount ?? 0} candidat(s)
                </span>
              </div>
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                {offer.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {POSITION_LABELS[offer.position]} · Publiée le{' '}
                {new Date(offer.createdAt).toLocaleDateString('fr-FR')}
              </p>
              <Link href={ROUTES.offers} className="inline-block pt-1">
                <Button variant="outline" size="sm">
                  Voir sur la place publique
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}

      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
          Candidats reçus à évaluer
        </h2>
        {stageMutation.isError ? (
          <p role="alert" className="text-xs font-semibold text-red-600">
            {mapToAppError(stageMutation.error).message}
          </p>
        ) : null}
        {loadingApps ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : candidates.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Aucune candidature reçue pour vos offres pour le moment.
          </p>
        ) : (
          <div className="space-y-3">
            {candidates.map((cand) => (
              <div
                key={cand.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-extrabold text-brand-navy dark:text-white">
                      {cand.applicantName}
                    </p>
                    <Badge
                      tone={
                        cand.stage === 'TRIAL_INVITED'
                          ? 'success'
                          : cand.stage === 'SHORTLISTED'
                            ? 'orange'
                            : 'neutral'
                      }
                    >
                      {STAGE_LABEL[cand.stage]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {cand.offerTitle} · {cand.applicantCity}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {cand.motivation}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link href={ROUTES.playerDetail(cand.applicantAccountId)}>
                    <Button variant="outline" size="sm">
                      Fiche joueur
                    </Button>
                  </Link>
                  <Link href={ROUTES.messages}>
                    <Button variant="ghost" size="sm" disabled={!capabilities.canMutate}>
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Message
                    </Button>
                  </Link>
                  {cand.stage === 'NEW' || cand.stage === 'SHORTLISTED' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!capabilities.canMutate || stageMutation.isPending}
                      onClick={() => {
                        stageMutation.mutate({
                          id: cand.id,
                          stage: cand.stage === 'NEW' ? 'SHORTLISTED' : 'TRIAL_INVITED',
                        });
                      }}
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {cand.stage === 'NEW' ? 'Présélectionner' : 'Convoquer'}
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function ClubOffersRoute() {
  return (
    <RequireRole allowedRoles={['CLUB']}>
      <ClubOffersContent />
    </RequireRole>
  );
}
