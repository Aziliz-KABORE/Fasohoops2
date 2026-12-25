'use client';

import { ArrowRight, Lock, Plus, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { mockPlayers } from '@/api/mocks/db';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { POSITION_LABELS } from '@/shared/data/showcaseData';
import { cn } from '@/shared/lib/cn';
import { formatHeightCm } from '@/shared/lib/formatters';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';

type SquadCategory = 'Toutes' | 'Senior Élite' | 'U18 Espoirs';

function ClubTeamsContent() {
  const { user } = useAuthSession();
  const capabilities = getStatusCapabilities(user);
  const [category, setCategory] = useState<SquadCategory>('Toutes');
  const [roster, setRoster] = useState(
    mockPlayers.map((p, idx) => ({
      id: p.id,
      fullName: p.fullName,
      position: POSITION_LABELS[p.position],
      squad: idx === 1 ? ('U18 Espoirs' as const) : ('Senior Élite' as const),
      heightCm: p.heightCm,
      pts: p.pts,
      licensed: p.febbaLicensed,
    })),
  );

  const visibleRoster = roster
    .filter((player) => (capabilities.canAccessMinors ? true : player.squad !== 'U18 Espoirs'))
    .filter((player) => (category === 'Toutes' ? true : player.squad === category));

  const handleQuickAdd = () => {
    if (!capabilities.canMutate) return;
    const nextNum = roster.length + 1;
    setRoster((prev) => [
      ...prev,
      {
        id: 'plr-1',
        fullName: `Recrue Espoir #${String(nextNum)}`,
        position: POSITION_LABELS.SMALL_FORWARD,
        squad: category === 'U18 Espoirs' ? 'U18 Espoirs' : 'Senior Élite',
        heightCm: 194,
        pts: 14.2,
        licensed: true,
      },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="orange">Gestion d&apos;effectifs</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Équipes &amp; Effectifs du club
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Organisez vos groupes Senior Élite et U18 Espoirs et vérifiez le statut des licences
            FEBBA.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!capabilities.canMutate}
            onClick={handleQuickAdd}
          >
            {capabilities.canMutate ? (
              <Plus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            Ajouter un joueur démo
          </Button>
          <Link href={ROUTES.clubDashboard}>
            <Button variant="primary" size="sm">
              Tableau de bord club
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>

      <AccountStatusBanner user={user} />

      <div className="flex flex-wrap gap-2">
        {(['Toutes', 'Senior Élite', 'U18 Espoirs'] as const)
          .filter((cat) => (capabilities.canAccessMinors ? true : cat !== 'U18 Espoirs'))
          .map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
              }}
              className={cn(
                'min-h-[40px] rounded-pill px-4 text-sm font-bold transition-colors',
                category === cat
                  ? 'bg-brand-orange text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
              )}
            >
              {cat}
            </button>
          ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleRoster.map((member, idx) => (
          <Card key={`${member.fullName}-${String(idx)}`} interactive className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy text-base font-extrabold text-white dark:bg-brand-orange">
                  {member.fullName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-brand-navy dark:text-white">
                    {member.fullName}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{member.position}</p>
                </div>
              </div>
              <Badge tone={member.squad === 'U18 Espoirs' ? 'gold' : 'orange'}>
                {member.squad}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-[#0D111D]">
              <div>
                <span className="text-slate-400">Taille</span>
                <p className="font-bold text-brand-navy dark:text-white">
                  {formatHeightCm(member.heightCm)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">PTS</span>
                <p className="font-bold text-brand-orange">{member.pts.toFixed(1)}</p>
              </div>
              <div>
                <span className="text-slate-400">Licence</span>
                <p className="inline-flex items-center gap-1 font-bold text-emerald-600">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  OK
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-2">
              <Link href={ROUTES.playerDetail(member.id)} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  Fiche scouting
                </Button>
              </Link>
              <Link href={ROUTES.messages}>
                <Button variant="ghost" size="sm" disabled={!capabilities.canMutate}>
                  Message
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function ClubTeamsRoute() {
  return (
    <RequireRole allowedRoles={['CLUB']}>
      <ClubTeamsContent />
    </RequireRole>
  );
}
