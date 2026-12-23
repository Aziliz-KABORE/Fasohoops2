import {
  API_BASE,
  PLAYER_ENDPOINTS,
  type ModerationResult,
  type PlayerDetail,
  type PlayerOwnerProfile,
  type PlayerOwnerUpdate,
  type PlayerReviewRequest,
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

export async function fetchMyPlayerProfile(): Promise<PlayerOwnerProfile> {
  const res = await axiosClient.get<PlayerOwnerProfile>(`${API_BASE}${PLAYER_ENDPOINTS.me}`);
  return res.data;
}

export async function updateMyPlayerProfile(data: PlayerOwnerUpdate): Promise<PlayerOwnerProfile> {
  const res = await axiosClient.put<PlayerOwnerProfile>(`${API_BASE}${PLAYER_ENDPOINTS.me}`, data);
  return res.data;
}

export async function requestMyPlayerProfileReview(reason: string): Promise<ModerationResult> {
  const payload: PlayerReviewRequest = { reason };
  const res = await axiosClient.post<ModerationResult>(
    `${API_BASE}${PLAYER_ENDPOINTS.meReviewRequests}`,
    payload,
  );
  return res.data;
}
