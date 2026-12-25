import {
  API_BASE,
  type Payment,
  type PaymentInitiationRequest,
  type PaymentStatusResponse,
  PAYMENT_ENDPOINTS,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import { createIdempotencyKey } from '@/shared/lib/idempotency';

export const paymentsApi = {
  initiate: async (
    body: PaymentInitiationRequest,
    idempotencyKey: string = createIdempotencyKey(),
  ): Promise<Payment> => {
    const res = await axiosClient.post<Payment>(`${API_BASE}${PAYMENT_ENDPOINTS.initiate}`, body, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
    return res.data;
  },
  status: async (paymentId: string): Promise<PaymentStatusResponse> => {
    const res = await axiosClient.get<PaymentStatusResponse>(
      `${API_BASE}${PAYMENT_ENDPOINTS.status(paymentId)}`,
    );
    return res.data;
  },
  list: async (): Promise<Payment[]> => {
    const res = await axiosClient.get<Payment[]>(`${API_BASE}${PAYMENT_ENDPOINTS.list}`);
    return res.data;
  },
};
