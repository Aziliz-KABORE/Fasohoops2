import {
  API_BASE,
  CONSENT_ENDPOINTS,
  type AcceptConsentRequest,
  type GuardianConsentRecord,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import type { PageResponse } from '@/api/http/types';

export async function acceptConsentApi(payload: AcceptConsentRequest): Promise<void> {
  await axiosClient.post(`${API_BASE}${CONSENT_ENDPOINTS.accept}`, payload);
}

export async function listGuardianConsentsApi(): Promise<GuardianConsentRecord[]> {
  const res = await axiosClient.get<PageResponse<GuardianConsentRecord>>(
    `${API_BASE}${CONSENT_ENDPOINTS.list}`,
  );
  return res.data.content;
}

export async function revokeGuardianConsentApi(playerId: string): Promise<GuardianConsentRecord> {
  const res = await axiosClient.post<GuardianConsentRecord>(
    `${API_BASE}${CONSENT_ENDPOINTS.revoke(playerId)}`,
  );
  return res.data;
}
