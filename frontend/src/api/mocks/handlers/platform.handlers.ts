import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';
import { mockPlayers, mockUsers } from '@/api/mocks/db';
import {
  BASKETBALL_EVENTS,
  MOCK_MESSAGE_THREADS,
  MOCK_VALIDATION_QUEUE,
  RECRUITMENT_OFFERS,
} from '@/shared/data/showcaseData';

const mockApplications = [
  {
    id: 'app-1',
    offerId: 'off-1',
    offerTitle: RECRUITMENT_OFFERS[0]?.title ?? 'Ailier Fort Titulaire',
    applicantAccountId: 'usr-player-1',
    applicantName: 'Koné Traoré',
    applicantCity: 'Ouagadougou',
    motivation: 'Disponible immédiatement pour les essais.',
    stage: 'SHORTLISTED',
    createdAt: new Date().toISOString(),
  },
];

const mockRoster: Array<{
  id: string;
  playerAccountId: string | null;
  fullName: string;
  position: string;
  squad: string;
  heightCm: number | null;
  jerseyNumber: number;
  febbaLicensed: boolean;
  createdAt: string;
}> = mockPlayers.map((p, idx) => ({
  id: `member-${p.id}`,
  playerAccountId: p.id,
  fullName: p.fullName,
  position: p.position ?? 'SMALL_FORWARD',
  squad: idx === 1 ? 'U18_ESPOIRS' : 'SENIOR_ELITE',
  heightCm: p.heightCm,
  jerseyNumber: idx + 4,
  febbaLicensed: p.febbaLicensed,
  createdAt: new Date().toISOString(),
}));

const mockThreads = MOCK_MESSAGE_THREADS.map((t) => ({
  id: t.id,
  contactId: `contact-${t.id}`,
  contactName: t.contactName,
  contactRole: t.contactRole,
  clubOrOrg: t.clubOrOrg,
  verified: t.verified,
  unreadCount: t.unreadCount,
  lastTimestamp: new Date().toISOString(),
  messages: t.messages.map((m) => ({
    id: m.id,
    sender: m.sender,
    text: m.text,
    createdAt: new Date().toISOString(),
  })),
}));

const mockValidations = [...MOCK_VALIDATION_QUEUE];
const mockEventRegistrations = new Set<string>();
const mockUniversalProfile = {
  id: 'usr-player-1',
  email: 'utilisateur@fasohoops.bf',
  fullName: 'Amadou Ouédraogo',
  role: 'PLAYER',
  validationStatus: 'NOT_APPLICABLE',
  city: 'Ouagadougou',
  avatarUrl: null as string | null,
  bio: '',
  phone: null as string | null,
  clubName: null as string | null,
  league: null as string | null,
  registrationNumber: null as string | null,
  certificationLevel: null as string | null,
  experienceYears: null as number | null,
  specialty: null as string | null,
  agencyName: null as string | null,
  licenseNumber: null as string | null,
  achievements: [] as Array<{
    id: string;
    title: string;
    season: string | null;
    category: string;
    highlightStat: string | null;
    description: string | null;
    createdAt: string;
  }>,
  portfolio: [] as Array<{
    id: string;
    mediaKind: 'IMAGE' | 'VIDEO';
    mediaUrl: string;
    title: string;
    category: string;
    description: string | null;
    createdAt: string;
  }>,
};

export const platformHandlers = [
  http.get(`${API_BASE}/profile/me`, () => HttpResponse.json(mockUniversalProfile)),
  http.put(`${API_BASE}/profile/me`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    Object.assign(mockUniversalProfile, body);
    return HttpResponse.json(mockUniversalProfile);
  }),
  http.post(`${API_BASE}/profile/me/avatar`, () => {
    const url = '/logo.svg';
    mockUniversalProfile.avatarUrl = url;
    return HttpResponse.json({
      assetId: 'asset-avatar-1',
      mediaUrl: url,
      contentType: 'image/png',
      mediaKind: 'IMAGE',
      sizeBytes: 1024,
    });
  }),
  http.post(`${API_BASE}/profile/me/media/upload`, ({ request }) => {
    const url = new URL(request.url);
    const title = url.searchParams.get('title') ?? 'Média sportif';
    const category = url.searchParams.get('category') ?? 'MATCH';
    const item = {
      id: `port-${String(Date.now())}`,
      mediaKind: 'IMAGE' as const,
      mediaUrl: '/logo.svg',
      title,
      category,
      description: url.searchParams.get('description'),
      createdAt: new Date().toISOString(),
    };
    mockUniversalProfile.portfolio.unshift(item);
    return HttpResponse.json(item, { status: 201 });
  }),
  http.post(`${API_BASE}/profile/me/media/link`, async ({ request }) => {
    const body = (await request.json()) as {
      mediaKind: 'IMAGE' | 'VIDEO';
      mediaUrl: string;
      title: string;
      category?: string;
      description?: string;
    };
    const item = {
      id: `port-${String(Date.now())}`,
      mediaKind: body.mediaKind,
      mediaUrl: body.mediaUrl,
      title: body.title,
      category: body.category ?? 'HIGHLIGHT',
      description: body.description ?? null,
      createdAt: new Date().toISOString(),
    };
    mockUniversalProfile.portfolio.unshift(item);
    return HttpResponse.json(item, { status: 201 });
  }),
  http.delete(`${API_BASE}/profile/me/portfolio/:itemId`, ({ params }) => {
    const idx = mockUniversalProfile.portfolio.findIndex((i) => i.id === params['itemId']);
    if (idx >= 0) mockUniversalProfile.portfolio.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
  http.post(`${API_BASE}/profile/me/achievements`, async ({ request }) => {
    const body = (await request.json()) as {
      title: string;
      season?: string;
      category?: string;
      highlightStat?: string;
      description?: string;
    };
    const ach = {
      id: `ach-${String(Date.now())}`,
      title: body.title,
      season: body.season ?? null,
      category: body.category ?? 'DISTINCTION',
      highlightStat: body.highlightStat ?? null,
      description: body.description ?? null,
      createdAt: new Date().toISOString(),
    };
    mockUniversalProfile.achievements.unshift(ach);
    return HttpResponse.json(ach, { status: 201 });
  }),
  http.delete(`${API_BASE}/profile/me/achievements/:achId`, ({ params }) => {
    const idx = mockUniversalProfile.achievements.findIndex((a) => a.id === params['achId']);
    if (idx >= 0) mockUniversalProfile.achievements.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(`${API_BASE}/stats/overview`, () => {
    const cityCounts = new Map<string, { players: number; clubs: number }>();
    for (const p of mockPlayers) {
      const city = p.city ?? 'Ouagadougou';
      const cur = cityCounts.get(city) ?? { players: 0, clubs: 0 };
      cur.players += 1;
      cityCounts.set(city, cur);
    }
    const byCity = Array.from(cityCounts.entries()).map(([city, stat]) => ({
      city,
      players: stat.players,
      clubs: stat.clubs + 1,
      sharePct: mockPlayers.length > 0 ? Math.round((stat.players * 100) / mockPlayers.length) : 0,
    }));

    return HttpResponse.json({
      totalPlayers: mockPlayers.length,
      visiblePlayers: mockPlayers.filter((p) => p.contactVisible).length,
      approvedClubs: mockUsers.filter((u) => u.role === 'CLUB').length,
      approvedCoaches: mockUsers.filter(
        (u) => u.role === 'COACH' && u.validationStatus === 'APPROVED',
      ).length,
      approvedAgents: mockUsers.filter(
        (u) => u.role === 'AGENT' && u.validationStatus === 'APPROVED',
      ).length,
      activeOffers: RECRUITMENT_OFFERS.length,
      upcomingEvents: BASKETBALL_EVENTS.length,
      activeConsents: 1,
      activeCitiesCount: byCity.length,
      totalRegistrations: mockEventRegistrations.size,
      byCity,
      byPosition: [
        { key: 'POWER_FORWARD', count: 1 },
        { key: 'SHOOTING_GUARD', count: 1 },
        { key: 'CENTER', count: 1 },
      ],
      byLevel: [
        { key: 'PRO', count: 1 },
        { key: 'AVANCE', count: 1 },
        { key: 'SEMI_PRO', count: 1 },
      ],
      topActiveClubs: [
        {
          clubId: 'club-1',
          clubName: 'AS Douanes Ouagadougou',
          city: 'Ouagadougou',
          activeOffers: RECRUITMENT_OFFERS.length,
          eventsCount: BASKETBALL_EVENTS.length,
          applicationsReceived: mockApplications.length,
        },
      ],
      generatedAt: new Date().toISOString(),
    });
  }),

  http.post(`${API_BASE}/clubs/offers/:offerId/apply`, async ({ params, request }) => {
    const offerId = params['offerId'] as string;
    const body = (await request.json()) as { motivation?: string };
    const created = {
      id: `app-${String(Date.now())}`,
      offerId,
      offerTitle: RECRUITMENT_OFFERS.find((o) => o.id === offerId)?.title ?? 'Offre club',
      applicantAccountId: 'usr-player-1',
      applicantName: 'Amadou Ouédraogo',
      applicantCity: 'Ouagadougou',
      motivation: body.motivation ?? '',
      stage: 'NEW',
      createdAt: new Date().toISOString(),
    };
    mockApplications.unshift(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.get(`${API_BASE}/clubs/offers/my-applications`, () => HttpResponse.json(mockApplications)),
  http.get(`${API_BASE}/clubs/offers/applications`, () => HttpResponse.json(mockApplications)),

  http.patch(
    `${API_BASE}/clubs/offers/applications/:applicationId/stage`,
    async ({ params, request }) => {
      const id = params['applicationId'] as string;
      const body = (await request.json()) as { stage: string };
      const found = mockApplications.find((a) => a.id === id);
      if (found) found.stage = body.stage;
      return HttpResponse.json(found ?? { id, stage: body.stage });
    },
  ),

  http.get(`${API_BASE}/clubs/teams`, () => HttpResponse.json(mockRoster)),

  http.post(`${API_BASE}/clubs/teams/members`, async ({ request }) => {
    const body = (await request.json()) as {
      fullName: string;
      position: string;
      squad: string;
      heightCm?: number | null;
      jerseyNumber?: number | null;
      febbaLicensed?: boolean;
    };
    const member = {
      id: `member-${String(Date.now())}`,
      playerAccountId: null,
      fullName: body.fullName,
      position: body.position,
      squad: body.squad,
      heightCm: body.heightCm ?? 192,
      jerseyNumber: body.jerseyNumber ?? 11,
      febbaLicensed: Boolean(body.febbaLicensed),
      createdAt: new Date().toISOString(),
    };
    mockRoster.push(member);
    return HttpResponse.json(member, { status: 201 });
  }),

  http.delete(`${API_BASE}/clubs/teams/members/:memberId`, ({ params }) => {
    const idx = mockRoster.findIndex((m) => m.id === params['memberId']);
    if (idx >= 0) mockRoster.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_BASE}/admin/validations/analytics`, () =>
    HttpResponse.json({
      totalAccounts: mockUsers.length,
      newUsers24h: 2,
      newUsers7d: 5,
      newUsers30d: mockUsers.length,
      emailVerifiedCount: mockUsers.filter((u) => u.emailVerified).length,
      mfaEnabledCount: mockUsers.filter((u) => u.mfaEnabled).length,
      byRole: {
        PLAYER: 1,
        CLUB: 2,
        COACH: 1,
        AGENT: 1,
        GUARDIAN: 1,
        ADMIN: 1,
      },
      byStatus: {
        PENDING: 1,
        APPROVED: 3,
        REJECTED: 1,
        NOT_APPLICABLE: 2,
      },
      totalOffers: RECRUITMENT_OFFERS.length,
      totalApplications: mockApplications.length,
      totalEvents: BASKETBALL_EVENTS.length,
      totalEventRegistrations: mockEventRegistrations.size,
      totalMessages: mockThreads.reduce((sum, t) => sum + t.messages.length, 0),
      activeConsents: 1,
      generatedAt: new Date().toISOString(),
    }),
  ),

  http.get(`${API_BASE}/admin/validations`, ({ request }) => {
    const url = new URL(request.url);
    const status = url.searchParams.get('status');
    const items = status ? mockValidations.filter((v) => v.status === status) : mockValidations;
    return HttpResponse.json(items);
  }),

  http.post(`${API_BASE}/admin/validations/:accountId/approve`, ({ params }) => {
    const found = mockValidations.find((v) => v.id === params['accountId']);
    if (found) found.status = 'APPROVED';
    return HttpResponse.json(found ?? { id: params['accountId'], status: 'APPROVED' });
  }),

  http.post(`${API_BASE}/admin/validations/:accountId/reject`, async ({ params, request }) => {
    const body = (await request.json()) as { reason?: string };
    const found = mockValidations.find((v) => v.id === params['accountId']);
    if (found) {
      found.status = 'REJECTED';
      found.notes = body.reason ?? found.notes;
    }
    return HttpResponse.json(found ?? { id: params['accountId'], status: 'REJECTED' });
  }),

  http.get(`${API_BASE}/messages/threads`, () => HttpResponse.json(mockThreads)),
  http.get(`${API_BASE}/messages/contacts`, () =>
    HttpResponse.json([
      {
        id: 'usr-coach-1',
        displayName: 'Coach Issaka Sawadogo',
        role: 'COACH',
        city: 'Ouagadougou',
      },
      {
        id: 'usr-admin-1',
        displayName: 'Direction Technique FEBBA',
        role: 'ADMIN',
        city: 'Ouagadougou',
      },
    ]),
  ),
  http.post(`${API_BASE}/messages/threads/:threadId/messages`, async ({ params, request }) => {
    const body = (await request.json()) as { body: string };
    const msg = {
      id: `msg-${String(Date.now())}`,
      sender: 'me' as const,
      text: body.body,
      createdAt: new Date().toISOString(),
    };
    const thr = mockThreads.find((t) => t.id === params['threadId']);
    if (thr) thr.messages.push(msg);
    return HttpResponse.json(msg, { status: 201 });
  }),

  http.get(`${API_BASE}/events/my-registrations`, () =>
    HttpResponse.json(Array.from(mockEventRegistrations)),
  ),
  http.post(`${API_BASE}/events/:eventId/register`, ({ params }) => {
    const eventId = params['eventId'] as string;
    mockEventRegistrations.add(eventId);
    return HttpResponse.json({ eventId, registered: true, registeredCount: 1 }, { status: 201 });
  }),
  http.delete(`${API_BASE}/events/:eventId/register`, ({ params }) => {
    const eventId = params['eventId'] as string;
    mockEventRegistrations.delete(eventId);
    return HttpResponse.json({ eventId, registered: false, registeredCount: 0 });
  }),
  http.get(`${API_BASE}/guardian/consents`, () =>
    HttpResponse.json({
      content: [
        {
          id: 'consent-1',
          playerAccountId: 'plr-2',
          guardianAccountId: 'usr-guardian-1',
          consentVersion: 'v1',
          status: 'GRANTED',
          grantedAt: new Date().toISOString(),
          revokedAt: null,
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    }),
  ),
  http.post(`${API_BASE}/guardian/consents/:playerId/revoke`, ({ params }) =>
    HttpResponse.json({
      id: 'consent-1',
      playerAccountId: params['playerId'],
      guardianAccountId: 'usr-guardian-1',
      consentVersion: 'v1',
      status: 'REVOKED',
      grantedAt: new Date().toISOString(),
      revokedAt: new Date().toISOString(),
    }),
  ),
];
