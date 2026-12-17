import {
  API_BASE,
  CONSENT_ENDPOINTS,
  type AcceptConsentRequest,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export async function acceptConsentApi(payload: AcceptConsentRequest): Promise<void> {
  await axiosClient.post(`${API_BASE}${CONSENT_ENDPOINTS.accept}`, payload);
}
