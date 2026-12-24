import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

export const subscriptionHandlers = [
  http.get(`${API_BASE}/subscriptions`, () => {
    const mockSubscriptions = [
      {
        id: 'sub-1' as string,
        accountId: 'mock-account-id' as string,
        planId: 'plan-club-mensuel',
        status: 'ACTIVE',
        startedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        expiresAt: new Date(Date.now() + 86400000 * 335).toISOString(),
        autoRenew: true,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      },
    ];
    return HttpResponse.json(mockSubscriptions);
  }),

  http.get(`${API_BASE}/subscriptions/{subscriptionId}`, ({ params }) => {
    const subscriptionId = params['subscriptionId'] as string;
    const mockSubscriptions = [
      {
        id: 'sub-1' as string,
        accountId: 'mock-account-id' as string,
        planId: 'plan-club-mensuel',
        status: 'ACTIVE',
        startedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        expiresAt: new Date(Date.now() + 86400000 * 335).toISOString(),
        autoRenew: true,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        updatedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      },
    ];
    const found = mockSubscriptions.find((s) => s.id === subscriptionId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'SUBSCRIPTION_NOT_FOUND', message: 'Abonnement introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),

  http.post(`${API_BASE}/subscriptions`, async ({ request }) => {
    const body = (await request.json()) as {
      planId?: string;
      durationMonths?: number;
      autoRenew?: boolean;
    };
    const subscription = {
      id: 'sub-' + String(Date.now()),
      accountId: 'mock-account-id' as string,
      planId: body.planId || 'plan-club-mensuel',
      status: 'ACTIVE',
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86400000 * 30).toISOString(),
      autoRenew: body.autoRenew ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(subscription, { status: 201 });
  }),

  http.delete(`${API_BASE}/subscriptions/{subscriptionId}`, () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
