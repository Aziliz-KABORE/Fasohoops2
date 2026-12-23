import { http, HttpResponse } from 'msw';
import {
  API_BASE,
  AUTH_ENDPOINTS,
  type AuthUser,
  type LoginRequest,
  type MfaVerifyRequest,
  type RegisterRequest,
} from '@/api/contract';
import { mockUsers } from '../db';

const MOCK_SESSION_KEY = 'fasohoops_mock_user_id';
const isVitest = typeof process !== 'undefined' && Boolean(process.env['VITEST']);

function saveMockBrowserSession(user: AuthUser): void {
  if (!isVitest && typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(MOCK_SESSION_KEY, user.id);
    } catch {
      // Ignorer si sessionStorage est indisponible.
    }
  }
}

function readMockBrowserSession(): AuthUser | null {
  if (!isVitest && typeof window !== 'undefined') {
    try {
      const id = window.sessionStorage.getItem(MOCK_SESSION_KEY);
      if (id) {
        return mockUsers.find((u) => u.id === id) ?? mockUsers[0] ?? null;
      }
    } catch {
      return null;
    }
  }
  return null;
}

function clearMockBrowserSession(): void {
  if (!isVitest && typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(MOCK_SESSION_KEY);
    } catch {
      // Ignorer si sessionStorage est indisponible.
    }
  }
}

export const authHandlers = [
  http.get(`${API_BASE}${AUTH_ENDPOINTS.csrf}`, () =>
    HttpResponse.json(
      { token: 'mock-csrf-token' },
      { headers: { 'Set-Cookie': 'XSRF-TOKEN=mock-csrf-token; Path=/; SameSite=Strict' } },
    ),
  ),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.register}`, async ({ request }) => {
    const body = (await request.json()) as RegisterRequest;
    const normalizedEmail = body.email.trim().toLowerCase();
    if (mockUsers.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return HttpResponse.json(
        {
          status: 409,
          code: 'EMAIL_ALREADY_REGISTERED',
          detail: 'Cette adresse e-mail est déjà utilisée.',
        },
        { status: 409 },
      );
    }

    const created: AuthUser = {
      id: `usr-${String(Date.now())}`,
      email: normalizedEmail,
      fullName: body.fullName.trim(),
      role: body.role,
      validationStatus:
        body.role === 'PLAYER' || body.role === 'GUARDIAN' ? 'NOT_APPLICABLE' : 'PENDING',
      emailVerified: false,
      mfaEnabled: false,
    };

    const mfaEnrollmentRequired = body.role === 'CLUB';
    saveMockBrowserSession(created);

    return HttpResponse.json(
      {
        accessToken: `mock-jwt-${created.id}`,
        user: created,
        mfaRequired: false,
        mfaEnrollmentRequired,
        mfaChallengeToken: null,
      },
      {
        status: 201,
        headers: mfaEnrollmentRequired
          ? undefined
          : {
              'Set-Cookie': `refresh_token=mock-refresh-${created.id}; Path=/api/v1/auth; HttpOnly; SameSite=Strict`,
            },
      },
    );
  }),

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

    if (found.mfaEnabled) {
      return HttpResponse.json({
        accessToken: null,
        user: null,
        mfaRequired: true,
        mfaEnrollmentRequired: false,
        mfaChallengeToken: `mock-mfa-${found.id}`,
      });
    }

    saveMockBrowserSession(found);

    return HttpResponse.json({
      accessToken: `mock-jwt-${found.id}`,
      user: found,
      mfaRequired: false,
      mfaEnrollmentRequired: found.role === 'CLUB' || found.role === 'ADMIN',
      mfaChallengeToken: null,
    });
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.mfaVerify}`, async ({ request }) => {
    const body = (await request.json()) as MfaVerifyRequest;
    if (!body.mfaChallengeToken.startsWith('mock-mfa-')) {
      return HttpResponse.json(
        {
          status: 401,
          code: 'INVALID_MFA_CHALLENGE',
          detail: 'Session MFA expirée ou invalide.',
        },
        { status: 401 },
      );
    }
    const valid = body.code === '123456' || (body.backupCode && body.backupCode.length >= 8);
    if (!valid) {
      return HttpResponse.json(
        {
          status: 401,
          code: 'INVALID_MFA_CODE',
          detail: 'Code de double authentification invalide.',
        },
        { status: 401 },
      );
    }
    const userId = body.mfaChallengeToken.replace('mock-mfa-', '');
    const user = mockUsers.find((u) => u.id === userId) ?? mockUsers[2];
    if (!user) {
      return HttpResponse.json(
        { status: 401, code: 'INVALID_MFA_CHALLENGE', detail: 'Session MFA invalide.' },
        { status: 401 },
      );
    }

    saveMockBrowserSession(user);

    return HttpResponse.json({
      accessToken: `mock-jwt-${user.id}`,
      user,
      mfaRequired: false,
      mfaEnrollmentRequired: false,
      mfaChallengeToken: null,
    });
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.passwordForgot}`, () => {
    return HttpResponse.json(
      {
        message:
          'Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé.',
      },
      { status: 202 },
    );
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.emailResend}`, () => {
    return HttpResponse.json(
      {
        message:
          'Si un compte non vérifié correspond à cette adresse, un nouvel e-mail a été envoyé.',
      },
      { status: 202 },
    );
  }),

  http.post(`${API_BASE}${AUTH_ENDPOINTS.refresh}`, ({ request }) => {
    const cookieHeader = request.headers.get('cookie') ?? '';
    const persistedUser = readMockBrowserSession();

    if (/(?:^|;\s*)refresh_token=[^;]+/.test(cookieHeader) || persistedUser) {
      const user = persistedUser ?? mockUsers[0];
      return HttpResponse.json({
        accessToken: `mock-refreshed-jwt-${user?.id ?? 'usr-player-1'}`,
        user,
        mfaRequired: false,
        mfaEnrollmentRequired: false,
        mfaChallengeToken: null,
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
    clearMockBrowserSession();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_BASE}${AUTH_ENDPOINTS.me}`, () => {
    return HttpResponse.json(readMockBrowserSession() ?? mockUsers[0]);
  }),
];
