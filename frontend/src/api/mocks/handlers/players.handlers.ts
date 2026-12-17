import { http, HttpResponse } from 'msw';
import { API_BASE, PLAYER_ENDPOINTS } from '@/api/contract';
import { mockPlayers } from '../db';

export const playersHandlers = [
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
        !player.city.toLowerCase().includes(q) &&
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
