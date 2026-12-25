'use client';

import { ArrowRight, CheckCircle2, ExternalLink, MessageSquare, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { LEVEL_LABELS, POSITION_LABELS, RECRUITMENT_OFFERS } from '@/shared/data/showcaseData';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

interface CandidateItem {
  id: string;
  playerId: string;
  playerName: string;
  offerTitle: string;
  city: string;
  stage: 'Nouveau' | 'Présélectionné' | 'Convocation essai';
}

const initialCandidates: CandidateItem[] = [
  {
    id: 'cand-1',
    playerId: 'plr-1',
    playerName: 'Koné Traoré',
    offerTitle: RECRUITMENT_OFFERS[0]?.title ?? 'Ailier Fort Titulaire',
    city: 'Ouagadougou',
    stage: 'Présélectionné',
  },
  {
    id: 'cand-2',
    playerId: 'plr-3',
    playerName: 'Salif Kaboré',
    offerTitle: RECRUITMENT_OFFERS[2]?.title ?? 'Pivot Protecteur de Cercle',
    city: 'Bobo-Dioulasso',
    stage: 'Nouveau',
  },
];

function ClubOffersContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);
  const [candidates, setCandidates] = useState<CandidateItem[]>(initialCandidates);

  const advanceCandidate = (id: string) => {
    if (!capabilities.canMutate) return;
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              stage: c.stage === 'Nouveau' ? 'Présélectionné' : 'Convocation essai',
            }
          : c,
      ),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="orange">Pipeline Recrutement</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Offres &amp; Candidatures du club
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Suivez vos offres publiées et convoquez les joueurs présélectionnés pour vos essais.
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

      <div className="grid gap-4 md:grid-cols-2">
        {RECRUITMENT_OFFERS.slice(0, 2).map((offer) => (
          <Card key={offer.id} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Badge tone="gold">{offer.contractType}</Badge>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                {offer.applicantsCount} candidats
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              {offer.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {POSITION_LABELS[offer.position]} · {LEVEL_LABELS[offer.level]} · Clôture{' '}
              {offer.deadline}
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

      <Card className="space-y-4">
        <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
          Candidats récents à évaluer
        </h2>
        <div className="space-y-3">
          {candidates.map((cand) => (
            <div
              key={cand.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-extrabold text-brand-navy dark:text-white">
                    {cand.playerName}
                  </p>
                  <Badge
                    tone={
                      cand.stage === 'Convocation essai'
                        ? 'success'
                        : cand.stage === 'Présélectionné'
                          ? 'orange'
                          : 'neutral'
                    }
                  >
                    {cand.stage}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {cand.offerTitle} · {cand.city}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={ROUTES.playerDetail(cand.playerId)}>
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
                {cand.stage !== 'Convocation essai' ? (
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={!capabilities.canMutate}
                    onClick={() => {
                      advanceCandidate(cand.id);
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {cand.stage === 'Nouveau' ? 'Présélectionner' : 'Convoquer'}
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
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
