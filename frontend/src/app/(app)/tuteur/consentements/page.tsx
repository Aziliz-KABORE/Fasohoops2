'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Lock, ShieldCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { mapToAppError } from '@/api/http/errorMapper';
import { RequireRole } from '@/app/guards/RequireRole';
import { ROUTES } from '@/app/routes';
import {
  listGuardianConsentsApi,
  revokeGuardianConsentApi,
} from '@/features/guardian/api/consentApi';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

function GuardianConsentsContent() {
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['guardian-consents-list'],
    queryFn: () => listGuardianConsentsApi(),
  });

  const revokeMutation = useMutation({
    mutationFn: (playerAccountId: string) => revokeGuardianConsentApi(playerAccountId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['guardian-consents-list'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-stats-overview'] }),
      ]);
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="gold">Espace Tuteur · Sans validation FEBBA requise</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Consentements des joueurs sous tutelle
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Consultez ou révoquez à tout moment la visibilité sportive des jeunes joueurs sous votre
            tutelle.
          </p>
        </div>

        <Link href={ROUTES.consentAccept}>
          <Button variant="outline" size="sm">
            Validation par lien d&apos;invitation
          </Button>
        </Link>
      </div>

      <Card className="flex items-start gap-3 border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30">
        <Lock
          className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          <strong>Garantie légale :</strong> même lorsque le consentement sportif est actif, les
          coordonnées personnelles (téléphone, e-mail) du joueur mineur restent masquées aux
          visiteurs publics.
        </div>
      </Card>

      {revokeMutation.isError ? (
        <p role="alert" className="text-xs font-semibold text-red-600">
          {mapToAppError(revokeMutation.error).message}
        </p>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-slate-500">Chargement des consentements...</p>
      ) : items.length === 0 ? (
        <Card className="p-6 text-sm text-slate-600 dark:text-slate-300">
          Aucun consentement enregistré pour le moment. Utilisez le lien d&apos;invitation transmis
          par le joueur mineur.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const isGranted = item.status === 'GRANTED' && !item.revokedAt;
            return (
              <Card key={item.id} className="flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                        Joueur #{item.playerAccountId.slice(0, 8)}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Version {item.consentVersion}
                      </p>
                    </div>
                    <Badge tone={isGranted ? 'success' : 'danger'}>
                      {isGranted ? 'Actif' : 'Révoqué'}
                    </Badge>
                  </div>

                  <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs dark:bg-[#0D111D]">
                    <p className="font-semibold text-brand-navy dark:text-white">
                      Accordé le : {new Date(item.grantedAt).toLocaleDateString('fr-FR')}
                    </p>
                    {item.revokedAt ? (
                      <p className="text-slate-500">
                        Révoqué le : {new Date(item.revokedAt).toLocaleDateString('fr-FR')}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <Link href={ROUTES.playerDetail(item.playerAccountId)}>
                    <Button variant="ghost" size="sm">
                      Voir la fiche
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </Link>

                  {isGranted ? (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={revokeMutation.isPending}
                      onClick={() => {
                        revokeMutation.mutate(item.playerAccountId);
                      }}
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      Révoquer
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Journal d&apos;accès mineurs activé : toute consultation par un club homologué est
            horodatée.
          </p>
        </div>
        <Link href={ROUTES.messages}>
          <Button variant="outline" size="sm">
            Contacter un club
          </Button>
        </Link>
      </Card>
    </div>
  );
}

export default function GuardianConsentsRoute() {
  return (
    <RequireRole allowedRoles={['GUARDIAN']}>
      <GuardianConsentsContent />
    </RequireRole>
  );
}
