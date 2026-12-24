import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

export const eventHandlers = [
  http.post(`${API_BASE}/events`, async ({ request }) => {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      eventType?: string;
      startAt?: string;
      endAt?: string;
      location?: string;
      city?: string;
      isPublic?: boolean;
      maxParticipants?: number;
    };
    const event = {
      id: 'mock-event-' + String(Date.now()),
      clubAccountId: 'mock-club-id' as string,
      title: body.title || 'Événement sans titre',
      description: body.description || '',
      eventType: body.eventType || 'OTHER',
      startAt: body.startAt || new Date().toISOString(),
      endAt: body.endAt || new Date(Date.now() + 86400000).toISOString(),
      location: body.location || 'Salle omnisport',
      city: body.city || 'Ouagadougou',
      isPublic: body.isPublic ?? true,
      maxParticipants: body.maxParticipants ?? null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return HttpResponse.json(event, { status: 201 });
  }),

  http.get(`${API_BASE}/events`, ({ request }) => {
    const url = new URL(request.url);
    const eventType = url.searchParams.get('eventType');
    const city = url.searchParams.get('city');
    const isPublic = url.searchParams.get('isPublic');

    const mockEvents = [
      {
        id: 'event-1' as string,
        clubAccountId: 'club-1' as string,
        title: 'Match amical U18',
        description: 'Rencontre amicale entre les U18 de deux clubs de la région.',
        eventType: 'MATCH' as const,
        startAt: new Date(Date.now() + 86400000 * 3).toISOString(),
        endAt: new Date(Date.now() + 86400000 * 3 + 7200000).toISOString(),
        location: 'Stade du 4-Août',
        city: 'Ouagadougou',
        isPublic: true,
        maxParticipants: 50,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'event-2' as string,
        clubAccountId: 'club-1' as string,
        title: 'Entraînement hebdomadaire',
        description: "Séance d'entraînement régulière du samedi matin.",
        eventType: 'TRAINING' as const,
        startAt: new Date(Date.now() + 86400000 * 7).toISOString(),
        endAt: new Date(Date.now() + 86400000 * 7 + 5400000).toISOString(),
        location: 'Terrain du centre',
        city: 'Bobo-Dioulasso',
        isPublic: true,
        maxParticipants: 30,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'event-3' as string,
        clubAccountId: 'club-2' as string,
        title: 'Tournoi de Noël',
        description: "Tournoi interclubs pour les fêtes de fin d'année.",
        eventType: 'TOURNAMENT' as const,
        startAt: new Date(Date.now() + 86400000 * 14).toISOString(),
        endAt: new Date(Date.now() + 86400000 * 14 + 28800000).toISOString(),
        location: 'Palais des sports',
        city: 'Ouagadougou',
        isPublic: true,
        maxParticipants: 100,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    let filtered = mockEvents;
    if (eventType) filtered = filtered.filter((e) => e.eventType === eventType);
    if (city) filtered = filtered.filter((e) => e.city === city);
    if (isPublic) filtered = filtered.filter((e) => e.isPublic === (isPublic === 'true'));

    return HttpResponse.json({
      content: filtered,
      page: 0,
      size: filtered.length,
      totalElements: filtered.length,
      totalPages: 1,
    });
  }),

  http.get(`${API_BASE}/events/{eventId}`, ({ params }) => {
    const eventId = params['eventId'] as string;
    const mockEvents = [
      {
        id: 'event-1' as string,
        clubAccountId: 'club-1' as string,
        title: 'Match amical U18',
        description: 'Rencontre amicale entre les U18 de deux clubs de la région.',
        eventType: 'MATCH' as const,
        startAt: new Date(Date.now() + 86400000 * 3).toISOString(),
        endAt: new Date(Date.now() + 86400000 * 3 + 7200000).toISOString(),
        location: 'Stade du 4-Août',
        city: 'Ouagadougou',
        isPublic: true,
        maxParticipants: 50,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    const found = mockEvents.find((e) => e.id === eventId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'EVENT_NOT_FOUND', message: 'Événement introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),
];
