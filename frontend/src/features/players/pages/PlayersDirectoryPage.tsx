'use client';

import { useState } from 'react';
import type { PlayerLevel, PlayerPosition } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Pagination } from '@/shared/ui/Pagination';
import { Skeleton } from '@/shared/ui/Skeleton';
import { PlayerCard } from '../components/PlayerCard';
import { PlayerFilters } from '../components/PlayerFilters';
import { usePlayersSearch } from '../hooks/usePlayersSearch';

export default function PlayersDirectoryPage() {
  const [q, setQ] = useState('');
  const [position, setPosition] = useState<PlayerPosition | ''>('');
  const [level, setLevel] = useState<PlayerLevel | ''>('');
  const [city, setCity] = useState('');
  const [page, setPage] = useState(0);

  const debouncedQ = useDebounce(q, 300);

  const { data, isLoading, isError, error, refetch } = usePlayersSearch({
    q: debouncedQ || undefined,
    position: position || undefined,
    level: level || undefined,
    city: city || undefined,
    page,
    size: 12,
  });

  const resetFilters = () => {
    setQ('');
    setPosition('');
    setLevel('');
    setCity('');
    setPage(0);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="space-y-2">
        <Badge tone="orange">
          {data ? `${String(data.totalElements)} joueurs inscrits` : 'Annuaire officiel'}
        </Badge>
        <h1 className="font-sans text-3xl font-extrabold tracking-tight text-brand-navy dark:text-white sm:text-4xl">
          Explorez les Talents
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Trouvez le profil idéal grâce à nos filtres avancés.
        </p>
      </div>

      <PlayerFilters
        q={q}
        position={position}
        level={level}
        city={city}
        onSearchChange={(val) => {
          setQ(val);
          setPage(0);
        }}
        onPositionChange={(val) => {
          setPosition(val);
          setPage(0);
        }}
        onLevelChange={(val) => {
          setLevel(val);
          setPage(0);
        }}
        onCityChange={(val) => {
          setCity(val);
          setPage(0);
        }}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-card" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={mapToAppError(error).message}
          onRetry={() => {
            void refetch();
          }}
        />
      ) : !data || data.content.length === 0 ? (
        <EmptyState
          description="Aucun joueur ne correspond à vos critères actuels."
          action={
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.content.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
