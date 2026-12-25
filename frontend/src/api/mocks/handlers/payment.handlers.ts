import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

const mockPayments = [
  {
    id: 'pay-1',
    accountId: 'mock-account-id',
    subscriptionId: 'sub-1',
    provider: 'CINETPAY',
    transactionId: 'tx-1001',
    amountFcfa: 5000,
    status: 'SUCCEEDED',
    phoneNumber: '+22670123456',
    redirectUrl: '/paiement/retour',
    receiptNumber: 'RCP-2026-0001',
    idempotencyKey: null,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
];

export const paymentHandlers = [
  http.post(`${API_BASE}/payments/initiate`, async ({ request }) => {
    const body = (await request.json()) as {
      subscriptionId?: string;
      provider?: string;
      transactionId?: string;
      amountFcfa?: number;
      phoneNumber?: string;
      redirectUrl?: string;
    };
    const payment = {
      id: 'pay-' + String(Date.now()),
      accountId: 'mock-account-id',
      subscriptionId: body.subscriptionId ?? null,
      provider: body.provider || 'CINETPAY',
      transactionId: body.transactionId || 'tx-' + String(Date.now()),
      amountFcfa: body.amountFcfa || 5000,
      status: 'PENDING',
      phoneNumber: body.phoneNumber || null,
      redirectUrl: body.redirectUrl || null,
      receiptNumber: null,
      idempotencyKey: request.headers.get('Idempotency-Key'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(payment, { status: 201 });
  }),

  http.get(`${API_BASE}/payments`, () => {
    return HttpResponse.json(mockPayments);
  }),

  http.get(`${API_BASE}/payments/:paymentId`, ({ params }) => {
    const paymentId = params['paymentId'] as string;
    const found = mockPayments.find((p) => p.id === paymentId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'PAYMENT_NOT_FOUND', detail: 'Paiement introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),

  http.get(`${API_BASE}/payments/:paymentId/status`, ({ params }) => {
    const paymentId = params['paymentId'] as string;
    const found = mockPayments.find((p) => p.id === paymentId) ?? mockPayments[0];
    return HttpResponse.json(found);
  }),

  http.post(`${API_BASE}/payments/webhook`, () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
