'use client';

import { useState } from 'react';
import { cn } from '@/shared/lib/cn';

export interface ShotZoneStat {
  id: string;
  label: string;
  made: number;
  attempts: number;
  leagueAvg: number;
  cx: number;
  cy: number;
}

const defaultZones: ShotZoneStat[] = [
  { id: 'paint', label: 'Raquette', made: 118, attempts: 184, leagueAvg: 56, cx: 160, cy: 195 },
  {
    id: 'mid-left',
    label: 'Mi-distance gauche',
    made: 34,
    attempts: 72,
    leagueAvg: 42,
    cx: 82,
    cy: 168,
  },
  {
    id: 'mid-right',
    label: 'Mi-distance droite',
    made: 41,
    attempts: 84,
    leagueAvg: 43,
    cx: 238,
    cy: 168,
  },
  {
    id: 'corner-left',
    label: '3 pts Corner gauche',
    made: 28,
    attempts: 65,
    leagueAvg: 36,
    cx: 34,
    cy: 205,
  },
  {
    id: 'wing-left',
    label: '3 pts Aile gauche',
    made: 39,
    attempts: 96,
    leagueAvg: 35,
    cx: 64,
    cy: 96,
  },
  {
    id: 'top',
    label: '3 pts Tête de raquette',
    made: 44,
    attempts: 108,
    leagueAvg: 34,
    cx: 160,
    cy: 62,
  },
  {
    id: 'wing-right',
    label: '3 pts Aile droite',
    made: 42,
    attempts: 100,
    leagueAvg: 35,
    cx: 256,
    cy: 96,
  },
  {
    id: 'corner-right',
    label: '3 pts Corner droit',
    made: 25,
    attempts: 58,
    leagueAvg: 36,
    cx: 286,
    cy: 205,
  },
];

export function ShotChartSvg({
  zones = defaultZones,
  playerName,
}: {
  zones?: ShotZoneStat[];
  playerName?: string;
}) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(zones[0]?.id ?? 'paint');
  const activeZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];

  const zoneColor = (pct: number, leagueAvg: number) => {
    const diff = pct - leagueAvg;
    if (diff >= 5) return { fill: '#10B981', badge: 'text-emerald-600 dark:text-emerald-400' };
    if (diff >= 0) return { fill: '#E8590C', badge: 'text-brand-orange' };
    return { fill: '#F2A93B', badge: 'text-amber-600 dark:text-amber-400' };
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-7">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-brand-navy p-3 dark:border-slate-700">
          <svg
            viewBox="0 0 320 250"
            role="img"
            aria-label={`Carte des tirs de ${playerName ?? 'le joueur'}`}
            className="mx-auto w-full max-w-md"
          >
            {/* Half court background */}
            <rect
              x="8"
              y="8"
              width="304"
              height="234"
              rx="10"
              fill="#111629"
              stroke="#334155"
              strokeWidth="1.5"
            />
            {/* 3-point arc */}
            <path
              d="M 28 242 V 168 C 28 95 85 45 160 45 C 235 45 292 95 292 168 V 242"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            {/* Key / Paint */}
            <rect
              x="112"
              y="138"
              width="96"
              height="104"
              fill="#1E293B"
              fillOpacity="0.65"
              stroke="#64748B"
              strokeWidth="1.5"
            />
            {/* Free throw circle */}
            <circle
              cx="160"
              cy="138"
              r="36"
              fill="none"
              stroke="#64748B"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Backboard & Hoop */}
            <line x1="142" y1="226" x2="178" y2="226" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="160" cy="216" r="7" fill="none" stroke="#E8590C" strokeWidth="2.5" />

            {/* Interactive Zone Nodes */}
            {zones.map((zone) => {
              const pct = Math.round((zone.made / Math.max(1, zone.attempts)) * 100);
              const { fill } = zoneColor(pct, zone.leagueAvg);
              const isSelected = activeZone?.id === zone.id;
              return (
                <g
                  key={zone.id}
                  onClick={() => {
                    setSelectedZoneId(zone.id);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={zone.cx}
                    cy={zone.cy}
                    r={isSelected ? 22 : 17}
                    fill={fill}
                    fillOpacity={isSelected ? 0.95 : 0.78}
                    stroke="#FFFFFF"
                    strokeWidth={isSelected ? 2.5 : 1.2}
                    className="transition-all duration-ui"
                  />
                  <text
                    x={zone.cx}
                    y={zone.cy + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10"
                    fontWeight="800"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="space-y-3 lg:col-span-5">
        {activeZone ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Zone sélectionnée
            </p>
            <h4 className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
              {activeZone.label}
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white p-2.5 shadow-sm dark:bg-surface-cardDark">
                <span className="block text-lg font-extrabold text-brand-orange">
                  {Math.round((activeZone.made / Math.max(1, activeZone.attempts)) * 100)}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">Réussite</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 shadow-sm dark:bg-surface-cardDark">
                <span className="block text-lg font-extrabold text-brand-navy dark:text-white">
                  {activeZone.made}/{activeZone.attempts}
                </span>
                <span className="text-[11px] font-medium text-slate-500">Tirs</span>
              </div>
              <div className="rounded-xl bg-white p-2.5 shadow-sm dark:bg-surface-cardDark">
                <span className="block text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                  {activeZone.leagueAvg}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">Moy. LNBB</span>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-1.5">
          {zones.map((zone) => {
            const pct = Math.round((zone.made / Math.max(1, zone.attempts)) * 100);
            const active = activeZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setSelectedZoneId(zone.id);
                }}
                className={cn(
                  'flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors',
                  active
                    ? 'border-brand-orange bg-orange-50 text-brand-orange dark:bg-orange-950/40 dark:text-brand-gold'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
                )}
              >
                <span className="truncate">{zone.label}</span>
                <span className="ml-2 font-extrabold">{pct}%</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
