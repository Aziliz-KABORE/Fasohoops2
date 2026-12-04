/**
 * @status PLAN
 */
export type PaymentProvider = 'ORANGE_MONEY' | 'MOOV_MONEY' | 'LIGDICASH' | 'CINETPAY';
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceFcfa: number;
  durationMonths: number;
  features: string[];
}

export interface PaymentInitiationRequest {
  planId: string;
  provider: PaymentProvider;
  phoneNumber: string;
  otpCode?: string;
}

export interface PaymentInitiationResponse {
  transactionId: string;
  redirectUrl?: string;
  status: PaymentStatus;
}

export interface PaymentStatusResponse {
  transactionId: string;
  status: PaymentStatus;
  amountFcfa: number;
  paidAt?: string;
  receiptNumber?: string;
}

export const PAYMENT_ENDPOINTS = {
  plans: '/subscriptions/plans',
  initiate: '/payments/initiate',
  confirmOtp: '/payments/confirm-otp',
  status: (txId: string) => `/payments/${txId}/status`,
  receipt: (txId: string) => `/payments/${txId}/receipt`,
} as const;
