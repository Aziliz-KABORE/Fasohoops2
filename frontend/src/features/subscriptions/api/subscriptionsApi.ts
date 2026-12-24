import {
  API_BASE,
  PAYMENT_ENDPOINTS,
  type Subscription,
  type SubscriptionCreateRequest,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export const subscriptionsApi = {
  list: async (): Promise<Subscription[]> => {
    const res = await axiosClient.get<Subscription[]>(
      `${API_BASE}${PAYMENT_ENDPOINTS.subscriptions}`,
    );
    return res.data;
  },
  detail: async (id: string): Promise<Subscription> => {
    const res = await axiosClient.get<Subscription>(
      `${API_BASE}${PAYMENT_ENDPOINTS.subscriptionDetail(id)}`,
    );
    return res.data;
  },
  create: async (body: SubscriptionCreateRequest): Promise<Subscription> => {
    const res = await axiosClient.post<Subscription>(
      `${API_BASE}${PAYMENT_ENDPOINTS.subscriptions}`,
      body,
    );
    return res.data;
  },
  cancel: async (id: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}${PAYMENT_ENDPOINTS.cancelSubscription(id)}`);
  },
};
