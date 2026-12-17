import { Search } from 'lucide-react';
import type { PlayerLevel, PlayerPosition } from '@/api/contract';

export interface PlayerFiltersProps {
  q: string;
  position: PlayerPosition | '';
  level: PlayerLevel | '';
  city: string;
  onSearchChange: (value: string) => void;
  onPositionChange: (value: PlayerPosition | '') => void;
  onLevelChange: (value: PlayerLevel | '') => void;
  onCityChange: (value: string) => void;
}

export function PlayerFilters({
  q,
  position,
  level,
  city,
  onSearchChange,
  onPositionChange,
  onLevelChange,
  onCityChange,
}: PlayerFiltersProps) {
  return (
    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-card dark:border-slate-800 dark:bg-surface-cardDark md:grid-cols-12">
      <div className="relative md:col-span-5">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Rechercher un joueur par nom, club ou ville"
          placeholder="Rechercher un joueur, club, ville..."
          value={q}
          onChange={(e) => {
            onSearchChange(e.target.value);
          }}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-10 text-sm text-brand-navy placeholder:text-slate-400 focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100"
        />
      </div>

      <select
        aria-label="Filtrer par poste"
        value={position}
        onChange={(e) => {
          onPositionChange(e.target.value as PlayerPosition | '');
        }}
        className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-3"
      >
        <option value="">Tous les postes</option>
        <option value="POINT_GUARD">Meneur</option>
        <option value="SHOOTING_GUARD">Arrière</option>
        <option value="SMALL_FORWARD">Ailier</option>
        <option value="POWER_FORWARD">Ailier Fort</option>
        <option value="CENTER">Pivot</option>
      </select>

      <select
        aria-label="Filtrer par niveau"
        value={level}
        onChange={(e) => {
          onLevelChange(e.target.value as PlayerLevel | '');
        }}
        className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-2"
      >
        <option value="">Tous les niveaux</option>
        <option value="DEBUTANT">Débutant</option>
        <option value="INTERMEDIAIRE">Espoir</option>
        <option value="AVANCE">U18 / Avancé</option>
        <option value="SEMI_PRO">Semi-Pro</option>
        <option value="PRO">Pro / Élite</option>
      </select>

      <select
        aria-label="Filtrer par ville"
        value={city}
        onChange={(e) => {
          onCityChange(e.target.value);
        }}
        className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-100 md:col-span-2"
      >
        <option value="">Toutes les villes</option>
        <option value="Ouagadougou">Ouagadougou</option>
        <option value="Bobo-Dioulasso">Bobo-Dioulasso</option>
        <option value="Koudougou">Koudougou</option>
      </select>
    </div>
  );
}
