import {
  API_BASE,
  type Payment,
  type PaymentInitiationRequest,
  type PaymentInitiationResponse,
  PAYMENT_ENDPOINTS,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export const paymentsApi = {
  initiate: async (body: PaymentInitiationRequest): Promise<PaymentInitiationResponse> => {
    const res = await axiosClient.post<PaymentInitiationResponse>(
      `${API_BASE}${PAYMENT_ENDPOINTS.initiate}`,
      body,
    );
    return res.data;
  },
  status: async (transactionId: string): Promise<PaymentStatusResponse> => {
    const res = await axiosClient.get<PaymentStatusResponse>(
      `${API_BASE}${PAYMENT_ENDPOINTS.status(transactionId)}`,
    );
    return res.data;
  },
  list: async (): Promise<Payment[]> => {
    const res = await axiosClient.get<Payment[]>(`${API_BASE}/payments`);
    return res.data;
  },
};

export type PaymentStatusResponse = {
  transactionId: string;
  status: string;
  amountFcfa: number;
  paidAt?: string;
  receiptNumber?: string;
};
