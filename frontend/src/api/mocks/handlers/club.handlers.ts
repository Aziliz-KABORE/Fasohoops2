import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

export const clubHandlers = [
  http.post(`${API_BASE}/clubs/offers`, ({ request }) => {
    const body = (await request.json()) as {
      title?: string;
      position?: string;
      level?: string;
      description?: string;
    };
    // Mock: créer une offre et la retourner
    const offer = {
      id: 'mock-offer-' + String(Date.now()),
      clubAccountId: 'mock-club-id' as string,
      title: body.title || 'Offre de recrutement',
      position: body.position || 'POINT_GUARD',
      level: body.level || 'PRO',
      description: body.description || "Description de l'offre",
      createdAt: new Date(),
      updatedAt: new Date(),
    } as const;
    return HttpResponse.json(offer, { status: 201 });
  }),

  http.get(`${API_BASE}/clubs/offers`, ({ request }) => {
    const url = new URL(request.url);
    const clubId = url.searchParams.get('clubId');
    const position = url.searchParams.get('position');
    const level = url.searchParams.get('level');

    // Données mock d'offres de recrutement
    const mockOffers = [
      {
        id: 'offer-1' as string,
        clubAccountId: 'club-1' as string,
        title: 'Meneur Senior',
        position: 'POINT_GUARD' as const,
        level: 'PRO' as const,
        description: "Recherche d'un meneur expérimenté pour la saison prochaine.",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as const,
      {
        id: 'offer-2' as string,
        clubAccountId: 'club-1' as string,
        title: 'Arrière Intermédiaire',
        position: 'SHOOTING_GUARD' as const,
        level: 'INTERMEDIAIRE' as const,
        description: "Poste d'arrière pour renforcer l'effectif.",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as const,
    ];

    let filtered = mockOffers;

    if (clubId) {
      filtered = filtered.filter((o) => o.clubAccountId === clubId);
    }
    if (position) {
      filtered = filtered.filter((o) => o.position === position);
    }
    if (level) {
      filtered = filtered.filter((o) => o.level === level);
    }

    return HttpResponse.json({
      content: filtered,
      page: 0,
      size: filtered.length,
      totalElements: filtered.length,
      totalPages: 1,
    } as const);
  }),

  http.get(`${API_BASE}/clubs/offers/{offerId}`, ({ params }) => {
    const offerId = params['offerId'] as string;
    const mockOffers = [
      {
        id: 'offer-1' as string,
        clubAccountId: 'club-1' as string,
        title: 'Meneur Senior',
        position: 'POINT_GUARD' as const,
        level: 'PRO' as const,
        description: "Recherche d'un meneur expérimenté pour la saison prochaine.",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as const,
      {
        id: 'offer-2' as string,
        clubAccountId: 'club-1' as string,
        title: 'Arrière Intermédiaire',
        position: 'SHOOTING_GUARD' as const,
        level: 'INTERMEDIAIRE' as const,
        description: "Poste d'arrière pour renforcer l'effectif.",
        createdAt: new Date(),
        updatedAt: new Date(),
      } as const,
    ];
    const found = mockOffers.find((o) => o.id === offerId);
    if (!found) {
      return HttpResponse.json(
        {
          status: 404,
          code: 'OFFER_NOT_FOUND' as const,
          message: 'Offre introuvable.',
        } as const,
        { status: 404 },
      );
    }
    return HttpResponse.json(found as const);
  }),
];
