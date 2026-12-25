'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, FileCheck2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { mapToAppError } from '@/api/http/errorMapper';
import { adminValidationsApi } from '@/api/platform/platformApi';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { RequireRole } from '../../../guards/RequireRole';

function AdminValidationsContent() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const capabilities = getStatusCapabilities(user);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: queue = [], isLoading } = useQuery({
    queryKey: ['admin-validations', filter],
    queryFn: () => adminValidationsApi.list(filter),
    enabled: Boolean(user),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminValidationsApi.approve(id),
    onSuccess: async () => {
      setActionError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-validations'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-stats-overview'] }),
      ]);
    },
    onError: (err) => {
      setActionError(mapToAppError(err).message);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminValidationsApi.reject(id, reason),
    onSuccess: async () => {
      setActionError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-validations'] }),
        queryClient.invalidateQueries({ queryKey: ['platform-stats-overview'] }),
      ]);
    },
    onError: (err) => {
      setActionError(mapToAppError(err).message);
    },
  });

  const pendingCount = queue.filter((item) => item.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="orange">Administration Fédérale FEBBA</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Homologations &amp; Validations FEBBA
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Examinez les pièces justificatives des clubs, entraîneurs et agents avant homologation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone="gold">{pendingCount} dossiers en attente</Badge>
          <Link href={ROUTES.players}>
            <Button variant="outline" size="sm">
              Annuaire joueurs
            </Button>
          </Link>
        </div>
      </div>

      <AccountStatusBanner
        user={user}
        pendingMessage="Votre compte administrateur FEBBA est en attente de co-validation. Les décisions d’homologation et les journaux d’accès mineurs sont désactivés."
        approvedMessage="Habilitation fédérale active : vous pouvez approuver ou refuser les dossiers en attente."
      />

      {actionError ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
          {actionError}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'ALL', label: 'Tous les dossiers' },
            { id: 'PENDING', label: 'En attente' },
            { id: 'APPROVED', label: 'Validés' },
            { id: 'REJECTED', label: 'Refusés' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
            }}
            className={cn(
              'min-h-[40px] rounded-pill px-4 text-sm font-bold transition-colors',
              filter === tab.id
                ? 'bg-brand-orange text-white'
                : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Chargement des dossiers...</p>
      ) : queue.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          Aucun dossier correspondant à ce filtre.
        </Card>
      ) : (
        <div className="space-y-4">
          {queue.map((item) => (
            <Card
              key={item.id}
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                    {item.entityName}
                  </h2>
                  <Badge tone="neutral">{fr.roles[item.role]}</Badge>
                  <Badge
                    tone={
                      item.status === 'APPROVED'
                        ? 'success'
                        : item.status === 'PENDING'
                          ? 'gold'
                          : 'danger'
                    }
                  >
                    {fr.statuses[item.status]}
                  </Badge>
                </div>
                <p className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <FileCheck2 className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                    Réf : {item.documentRef}
                  </span>
                  <span>·</span>
                  <span>{item.city}</span>
                  <span>·</span>
                  <span>Soumis le {new Date(item.submittedAt).toLocaleDateString('fr-FR')}</span>
                </p>
                {item.notes ? (
                  <p className="text-sm text-slate-700 dark:text-slate-300">{item.notes}</p>
                ) : null}
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={
                    !capabilities.canMutate ||
                    item.status === 'APPROVED' ||
                    approveMutation.isPending
                  }
                  onClick={() => {
                    approveMutation.mutate(item.id);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Homologuer
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={
                    !capabilities.canMutate ||
                    item.status === 'REJECTED' ||
                    rejectMutation.isPending
                  }
                  onClick={() => {
                    rejectMutation.mutate({
                      id: item.id,
                      reason: 'Justificatifs incomplets ou non conformes FEBBA.',
                    });
                  }}
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Refuser
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="flex items-center gap-3 bg-slate-50 dark:bg-[#0D111D]">
        {capabilities.canAccessMinors ? (
          <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Lock className="h-5 w-5 text-amber-600" aria-hidden="true" />
        )}
        <p className="text-xs text-slate-600 dark:text-slate-300">
          {capabilities.canAccessMinors
            ? "Les décisions d'homologation débloquent automatiquement la publication d'offres de recrutement pour les clubs validés."
            : 'Audit des accès mineurs et décisions fédérales verrouillés tant que le compte administrateur n’est pas validé.'}
        </p>
      </Card>
    </div>
  );
}

export default function AdminValidationsRoute() {
  return (
    <RequireRole allowedRoles={['ADMIN']}>
      <AdminValidationsContent />
    </RequireRole>
  );
}
