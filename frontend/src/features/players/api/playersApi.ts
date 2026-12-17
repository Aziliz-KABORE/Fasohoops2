import {
  API_BASE,
  PLAYER_ENDPOINTS,
  type PlayerDetail,
  type PlayerSearchParams,
  type PlayerSummary,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import type { PageResponse } from '@/api/http/types';

export async function fetchPlayers(
  params: PlayerSearchParams,
): Promise<PageResponse<PlayerSummary>> {
  const res = await axiosClient.get<PageResponse<PlayerSummary>>(
    `${API_BASE}${PLAYER_ENDPOINTS.list}`,
    { params },
  );
  return res.data;
}

export async function fetchPlayerById(id: string): Promise<PlayerDetail> {
  const res = await axiosClient.get<PlayerDetail>(`${API_BASE}${PLAYER_ENDPOINTS.detail(id)}`);
  return res.data;
}
