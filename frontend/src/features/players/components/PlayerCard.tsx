import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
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
  const initial = player.fullName.charAt(0).toUpperCase();
  const levelInfo = levelMeta[player.level];

  return (
    <Link to={ROUTES.playerDetail(player.id)} className="block focus-visible:outline-none">
      <Card className="group h-full transition-all duration-ui hover:-translate-y-0.5 hover:border-brand-orange/60 hover:shadow-elevated">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-lg font-bold text-white shadow-sm">
              {initial}
            </div>
            <div>
              <h2 className="font-sans text-base font-bold text-brand-navy group-hover:text-brand-orange dark:text-white">
                {player.fullName}
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {positionLabels[player.position]}
              </p>
            </div>
          </div>
          <Badge tone={levelInfo.tone}>{levelInfo.label}</Badge>
        </div>

        <p className="mt-4 text-xs text-slate-600 dark:text-slate-300">
          {[
            player.clubName ?? 'Agent libre',
            player.city,
            formatHeightCm(player.heightCm),
            player.age ? `${String(player.age)} ans` : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700/60">
          <div className="flex gap-5">
            <div>
              <span className="block font-sans text-base font-bold text-brand-navy dark:text-white">
                {player.pts.toFixed(1)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                PTS
              </span>
            </div>
            <div>
              <span className="block font-sans text-base font-bold text-brand-navy dark:text-white">
                {player.reb.toFixed(1)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                REB
              </span>
            </div>
            <div>
              <span className="block font-sans text-base font-bold text-brand-navy dark:text-white">
                {player.ast.toFixed(1)}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                AST
              </span>
            </div>
          </div>

          <span
            title={getMinorContactLabel(player.contactVisible)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400"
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
