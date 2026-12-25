import { http, HttpResponse } from 'msw';
import {
  API_BASE,
  PLAYER_ENDPOINTS,
  type PlayerOwnerProfile,
  type PlayerOwnerUpdate,
} from '@/api/contract';
import { mockPlayers } from '../db';

// Profil de démonstration : MSW ne porte aucune décision d'autorisation.
// Les endpoints publics de recherche et de détail restent des données de vitrine.
const mockOwnerProfile: PlayerOwnerProfile = {
  viewType: 'owner',
  id: 'usr-player-1',
  displayName: 'Amadou Ouédraogo',
  visibilityStatus: 'NOT_VISIBLE',
  accountValidationStatus: 'NOT_APPLICABLE',
  moderationStatus: 'PUBLISHED',
  visibilityBlockers: ['VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED'],
  emailVerified: true,
  rejectionReason: null,
  reviewRequestAllowed: false,
  contactVisible: false,
  visibilityRequested: false,
  position: 'POINT_GUARD',
  level: 'AVANCE',
  heightCm: 183,
  city: 'Ouagadougou',
  bio: '',
  goals: [],
};

export const playersHandlers = [
  http.get(`${API_BASE}${PLAYER_ENDPOINTS.me}`, () => HttpResponse.json(mockOwnerProfile)),
  http.put(`${API_BASE}${PLAYER_ENDPOINTS.me}`, async ({ request }) => {
    const body = (await request.json()) as Partial<PlayerOwnerUpdate>;
    return HttpResponse.json({
      ...mockOwnerProfile,
      position: body.position ?? null,
      level: body.level ?? null,
      heightCm: body.heightCm ?? null,
      city: body.city ?? null,
      bio: body.bio ?? null,
      visibilityRequested: Boolean(body.visibilityRequested),
      goals: body.goals ?? [],
      // birthDate reste en écriture seule : jamais renvoyé dans la réponse.
    } satisfies PlayerOwnerProfile);
  }),
  http.post(`${API_BASE}${PLAYER_ENDPOINTS.meReviewRequests}`, async ({ request }) => {
    const body = (await request.json()) as { reason?: string };
    if (!body.reason || body.reason.trim().length === 0) {
      return HttpResponse.json(
        {
          status: 400,
          code: 'VALIDATION_FAILED',
          detail: 'Le motif de la demande est obligatoire.',
        },
        { status: 400 },
      );
    }
    return HttpResponse.json({ moderationStatus: 'APPEAL_REQUESTED' });
  }),
  http.get(`${API_BASE}${PLAYER_ENDPOINTS.list}`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.trim().toLowerCase() ?? '';
    const position = url.searchParams.get('position');
    const level = url.searchParams.get('level');
    const city = url.searchParams.get('city');
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Math.min(Number(url.searchParams.get('size') ?? '12'), 20);

    const filtered = mockPlayers.filter((player) => {
      if (
        q &&
        !player.fullName.toLowerCase().includes(q) &&
        !(player.city ?? '').toLowerCase().includes(q) &&
        !(player.clubName?.toLowerCase().includes(q) ?? false)
      ) {
        return false;
      }
      if (position && player.position !== position) {
        return false;
      }
      if (level && player.level !== level) {
        return false;
      }
      if (city && player.city !== city) {
        return false;
      }
      return true;
    });

    const start = page * size;
    const content = filtered.slice(start, start + size);

    return HttpResponse.json({
      content,
      page,
      size,
      totalElements: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / size)),
    });
  }),

  http.get(`${API_BASE}/players/:id`, ({ params }) => {
    const found = mockPlayers.find((p) => p.id === params['id']);
    if (!found) {
      return HttpResponse.json(
        {
          status: 404,
          code: 'PLAYER_NOT_FOUND',
          message: 'Joueur introuvable.',
        },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),
];
