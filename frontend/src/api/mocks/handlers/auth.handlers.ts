import { http, HttpResponse } from 'msw';
import { API_BASE, AUTH_ENDPOINTS, type LoginRequest } from '@/api/contract';
import { mockUsers } from '../db';

export const authHandlers = [
  http.get(`${API_BASE}${AUTH_ENDPOINTS.csrf}`, () =>
    HttpResponse.json(
      { token: 'mock-csrf-token' },
      { headers: { 'Set-Cookie': 'XSRF-TOKEN=mock-csrf-token; Path=/; SameSite=Strict' } },
    ),
  ),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.login}`, async ({ request }) => {
    const body = (await request.json()) as LoginRequest;
    const found = mockUsers.find((u) => u.email === body.email);

    if (!found || body.password.length < 6) {
      return HttpResponse.json(
        {
          status: 401,
          code: 'INVALID_CREDENTIALS',
          detail: 'Email ou mot de passe incorrect.',
        },
        { status: 401 },
      );
    }

    return HttpResponse.json({
      accessToken: `mock-jwt-${found.id}`,
      user: found,
    });
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.refresh}`, ({ request }) => {
    const cookieHeader = request.headers.get('cookie') ?? '';
    if (/(?:^|;\s*)refresh_token=[^;]+/.test(cookieHeader)) {
      return HttpResponse.json({
        accessToken: 'mock-refreshed-jwt-usr-player-1',
        user: mockUsers[0],
      });
    }

    return HttpResponse.json(
      {
        status: 401,
        code: 'NO_REFRESH_COOKIE',
        detail: 'Session expirée.',
      },
      { status: 401 },
    );
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.logout}`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_BASE}${AUTH_ENDPOINTS.me}`, () => {
    return HttpResponse.json(mockUsers[0]);
  }),
];
