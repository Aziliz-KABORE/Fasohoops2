'use client';

import { CheckCircle2, FileCheck2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { MOCK_VALIDATION_QUEUE, type ValidationRequestItem } from '@/shared/data/showcaseData';
import { fr } from '@/shared/i18n/fr';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { RequireRole } from '../../../guards/RequireRole';

function AdminValidationsContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);
  const [queue, setQueue] = useState<ValidationRequestItem[]>(MOCK_VALIDATION_QUEUE);
  const [filter, setFilter] = useState<'ALL' | ValidationRequestItem['status']>('ALL');

  const updateDecision = (id: string, status: 'APPROVED' | 'REJECTED') => {
    if (!capabilities.canMutate) return;
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  const visibleItems = queue.filter((item) => (filter === 'ALL' ? true : item.status === filter));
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

      <div className="space-y-4">
        {visibleItems.map((item) => (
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
                <span>Soumis le {item.submittedAt}</span>
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-300">{item.notes}</p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                disabled={!capabilities.canMutate || item.status === 'APPROVED'}
                onClick={() => {
                  updateDecision(item.id, 'APPROVED');
                }}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Homologuer
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!capabilities.canMutate || item.status === 'REJECTED'}
                onClick={() => {
                  updateDecision(item.id, 'REJECTED');
                }}
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Refuser
              </Button>
            </div>
          </Card>
        ))}
      </div>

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
