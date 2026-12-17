import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { PlayerSearchParams } from '@/api/contract';
import { fetchPlayerById, fetchPlayers } from '../api/playersApi';

export function usePlayersSearch(params: PlayerSearchParams) {
  return useQuery({
    queryKey: ['players', params],
    queryFn: () => fetchPlayers(params),
    placeholderData: keepPreviousData,
  });
}

export function usePlayerDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['player', id],
    queryFn: () => fetchPlayerById(id ?? ''),
    enabled: Boolean(id),
  });
}
