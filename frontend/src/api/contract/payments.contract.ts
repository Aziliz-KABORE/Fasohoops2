/**
 * @status VERIFIED
 * Contrat des paiements et abonnements (étape 6 — F Subscriptions).
 */

export type PaymentProvider = 'CINETPAY';
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceFcfa: number;
  durationMonths: number;
  features: string[];
}

export interface Subscription {
  id: string;
  accountId: string;
  planId: string;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  startedAt: string; // ISO 8601
  expiresAt: string; // ISO 8601
  autoRenew: boolean;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface Payment {
  id: string;
  accountId: string;
  subscriptionId: string | null;
  provider: PaymentProvider;
  transactionId: string;
  amountFcfa: number;
  status: PaymentStatus;
  phoneNumber: string | null;
  redirectUrl: string | null;
  receiptNumber: string | null;
  idempotencyKey: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface PaymentInitiationRequest {
  subscriptionId?: string | null;
  provider: PaymentProvider;
  transactionId: string;
  amountFcfa: number;
  phoneNumber?: string;
  redirectUrl?: string;
}

export interface PaymentStatusResponse {
  id?: string;
  transactionId: string;
  status: PaymentStatus;
  amountFcfa: number;
  paidAt?: string;
  updatedAt?: string;
  receiptNumber?: string | null;
}

export interface SubscriptionCreateRequest {
  planId: string;
  durationMonths?: number;
  autoRenew?: boolean;
}

export const PAYMENT_ENDPOINTS = {
  initiate: '/payments/initiate',
  list: '/payments',
  status: (paymentId: string) => `/payments/${paymentId}/status`,
  subscriptions: '/subscriptions',
  subscriptionDetail: (id: string) => `/subscriptions/${id}`,
  cancelSubscription: (id: string) => `/subscriptions/${id}`,
} as const;
