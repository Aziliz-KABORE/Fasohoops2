'use client';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { AuthUser, UserRole } from '@/api/contract';
import { fr } from '@/shared/i18n/fr';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

const defaultRejectionReasons: Record<UserRole, string> = {
  PLAYER: 'Licence FEBBA ou justificatif d’identité non conforme.',
  CLUB: 'Récépissé d’affiliation régionale ou attestation d’assurance incomplet.',
  COACH: 'Diplôme d’entraîneur FIBA/FEBBA expiré ou illisible.',
  AGENT: 'Mandat d’agent ou attestation de représentation non validé.',
  GUARDIAN: 'Pièce d’identité du tuteur ou lien de tutelle non vérifié.',
  ADMIN: 'Habilitation fédérale suspendue ou en attente de renouvellement.',
};

export interface AccountStatusBannerProps {
  user: AuthUser | null;
  pendingMessage?: string;
  approvedMessage?: string;
  rejectionReasonFallback?: string;
}

export function AccountStatusBanner({
  user,
  pendingMessage,
  approvedMessage,
  rejectionReasonFallback,
}: AccountStatusBannerProps) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!user || user.role === 'GUARDIAN') return null;

  const { isPending, isApproved, isRejected } = getStatusCapabilities(user);
  const roleLabel = fr.roles[user.role];

  if (isApproved) {
    const statusBadgeText =
      user.validationStatus === 'NOT_APPLICABLE'
        ? fr.statuses.NOT_APPLICABLE
        : fr.statuses.APPROVED;
    return (
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>
            <strong>{roleLabel} :</strong>{' '}
            {approvedMessage ?? 'Accès complet activé sur votre tableau de bord.'}
          </span>
        </div>
        <Badge tone="success">{statusBadgeText}</Badge>
      </div>
    );
  }

  if (isPending) {
    return (
      <Card className="space-y-3 border-amber-300 bg-amber-50/80 dark:border-amber-800 dark:bg-amber-950/30">
        <div role="status" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-brand-navy dark:text-white">
                Compte {roleLabel} en attente de validation FEBBA
              </h2>
            </div>
            <Badge tone="gold">{fr.statuses.PENDING}</Badge>
          </div>
          <p className="text-sm leading-relaxed text-amber-950 dark:text-amber-100">
            {pendingMessage ??
              'Votre dossier est en cours d’examen par la direction technique FEBBA. Les actions de gestion sont désactivées : aucune publication d’offre et aucun accès aux joueurs mineurs ne sont autorisés.'}
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Actions désactivées
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Publication d&apos;offres bloquée
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Données mineurs protégées / inaccessibles
            </span>
          </div>
        </div>
      </Card>
    );
  }

  if (isRejected) {
    const reason =
      user.rejectionReason?.trim() || rejectionReasonFallback || defaultRejectionReasons[user.role];

    const handleSubmitReview = (e: React.SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      setReviewSubmitted(true);
      setReviewOpen(false);
    };

    return (
      <Card className="space-y-4 border-red-300 bg-red-50/80 dark:border-red-900/60 dark:bg-red-950/30">
        <div role="alert" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-600 dark:text-red-400" aria-hidden="true" />
              <h2 className="text-base font-extrabold text-red-900 dark:text-red-200">
                Compte {roleLabel} refusé — Mode lecture seule
              </h2>
            </div>
            <Badge tone="danger">{fr.statuses.REJECTED}</Badge>
          </div>
          <p className="text-sm font-medium text-red-900 dark:text-red-100">
            <strong>Motif du refus :</strong> {reason}
          </p>
          <p className="text-xs text-red-800 dark:text-red-300">
            Votre espace est passé en lecture seule : les actions, la publication d&apos;offres et
            l&apos;accès aux dossiers mineurs sont désactivés.
          </p>
        </div>

        {reviewSubmitted ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Demande de révision transmise à la commission FEBBA. Vous serez notifié par e-mail.
          </div>
        ) : reviewOpen ? (
          <form
            onSubmit={handleSubmitReview}
            className="space-y-3 rounded-xl bg-white/80 p-3.5 dark:bg-[#0D111D]"
          >
            <label
              htmlFor="review-request-note"
              className="block text-xs font-bold text-brand-navy dark:text-slate-200"
            >
              Précisions ou référence du document corrigé
            </label>
            <textarea
              id="review-request-note"
              rows={2}
              required
              value={reviewNote}
              onChange={(e) => {
                setReviewNote(e.target.value);
              }}
              placeholder="Ex. Nouveau récépissé FEBBA n°2026-884 joint pour réexamen..."
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-surface-cardDark dark:text-white"
            />
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setReviewOpen(false);
                }}
              >
                Annuler
              </Button>
              <Button type="submit" variant="primary" size="sm">
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Envoyer la demande de révision
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Lecture seule active
            </span>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                setReviewOpen(true);
              }}
            >
              Demander une révision
            </Button>
          </div>
        )}
      </Card>
    );
  }

  return null;
}
