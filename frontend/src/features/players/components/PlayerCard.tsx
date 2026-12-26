import { MapPin, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import type { PlayerLevel, PlayerPosition, PlayerSummary } from '@/api/contract';
import { ROUTES } from '@/app/routes';
import { formatHeightCm } from '@/shared/lib/formatters';
import { getMinorContactLabel } from '@/shared/lib/minorPrivacy';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';

const positionLabels: Record<PlayerPosition, string> = {
  POINT_GUARD: 'Meneur',
  SHOOTING_GUARD: 'Arrière',
  SMALL_FORWARD: 'Ailier',
  POWER_FORWARD: 'Ailier Fort',
  CENTER: 'Pivot',
};

const levelMeta: Record<
  PlayerLevel,
  { label: string; tone: 'neutral' | 'orange' | 'gold' | 'success' }
> = {
  DEBUTANT: { label: 'Débutant', tone: 'neutral' },
  INTERMEDIAIRE: { label: 'Espoir', tone: 'neutral' },
  AVANCE: { label: 'U18 / Avancé', tone: 'gold' },
  SEMI_PRO: { label: 'Semi-Pro', tone: 'orange' },
  PRO: { label: 'Pro / Élite', tone: 'success' },
};

export function PlayerCard({ player }: { player: PlayerSummary }) {
  const displayName = player.displayName ?? player.fullName;
  const initial = displayName.charAt(0).toUpperCase();
  const levelInfo = player.level
    ? levelMeta[player.level]
    : { label: 'Non précisé', tone: 'neutral' as const };
  const positionLabel = player.position ? positionLabels[player.position] : 'Poste à préciser';

  return (
    <Link href={ROUTES.playerDetail(player.id)} className="group block focus-visible:outline-none">
      <Card interactive className="h-full">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {player.avatarUrl ? (
              <img
                src={player.avatarUrl}
                alt={displayName}
                className="h-12 w-12 shrink-0 rounded-2xl object-cover shadow-sm transition-transform duration-ui group-hover:scale-105"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-lg font-extrabold text-white shadow-sm transition-transform duration-ui group-hover:scale-105">
                {initial}
              </div>
            )}
            <div>
              <h2 className="text-base font-extrabold text-brand-navy transition-colors group-hover:text-brand-orange dark:text-white">
                {displayName}
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {positionLabel}
              </p>
            </div>
          </div>
          <Badge tone={levelInfo.tone}>{levelInfo.label}</Badge>
        </div>

        <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-orange" aria-hidden="true" />
          <span className="truncate">
            {[
              player.clubName ?? 'Agent libre',
              player.city,
              formatHeightCm(player.heightCm),
              player.age ? `${String(player.age)} ans` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700/60">
          <div className="flex gap-4">
            <div>
              <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                {typeof player.pts === 'number' ? player.pts.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                PTS
              </span>
            </div>
            <div>
              <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                {typeof player.reb === 'number' ? player.reb.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                REB
              </span>
            </div>
            <div>
              <span className="block text-base font-extrabold text-brand-navy dark:text-white">
                {typeof player.ast === 'number' ? player.ast.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                AST
              </span>
            </div>
          </div>

          <span
            title={getMinorContactLabel(player.contactVisible)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400"
          >
            <ShieldCheck
              className={`h-4 w-4 ${player.febbaLicensed ? 'text-emerald-500' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            {player.febbaLicensed ? 'FEBBA' : 'Libre'}
          </span>
        </div>
      </Card>
    </Link>
  );
}
