import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

export const notificationHandlers = [
  http.get(`${API_BASE}/notifications`, () => {
    const mockNotifications = [
      {
        id: 'notif-1' as string,
        accountId: 'mock-account-id' as string,
        title: 'Nouvelle offre de recrutement',
        message: 'Un club a publié une offre de meneur senior.',
        type: 'OFFER' as const,
        isRead: false,
        link: '/club/offres',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        readAt: null,
      },
      {
        id: 'notif-2' as string,
        accountId: 'mock-account-id' as string,
        title: 'Événement à venir',
        message: 'Le match amical U18 a lieu dans 3 jours.',
        type: 'EVENT' as const,
        isRead: false,
        link: '/evenements',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        readAt: null,
      },
      {
        id: 'notif-3' as string,
        accountId: 'mock-account-id' as string,
        title: 'Compte validé',
        message: 'Votre compte a été homologué par la FEBBA.',
        type: 'VALIDATION' as const,
        isRead: true,
        link: '/profil',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        readAt: new Date(Date.now() - 86400000 + 1800000).toISOString(),
      },
    ];
    return HttpResponse.json({
      content: mockNotifications,
      page: 0,
      size: mockNotifications.length,
      totalElements: mockNotifications.length,
      totalPages: 1,
    });
  }),

  http.get(`${API_BASE}/notifications/unread-count`, () => {
    return HttpResponse.json({ count: 2 });
  }),

  http.get(`${API_BASE}/notifications/{notificationId}`, ({ params }) => {
    const notificationId = params['notificationId'] as string;
    const mockNotifications = [
      {
        id: 'notif-1' as string,
        accountId: 'mock-account-id' as string,
        title: 'Nouvelle offre de recrutement',
        message: 'Un club a publié une offre de meneur senior.',
        type: 'OFFER' as const,
        isRead: false,
        link: '/club/offres',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        readAt: null,
      },
    ];
    const found = mockNotifications.find((n) => n.id === notificationId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'NOTIFICATION_NOT_FOUND', message: 'Notification introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),

  http.put(`${API_BASE}/notifications/{notificationId}/read`, () => {
    return HttpResponse.json({ status: 'ok' });
  }),

  http.put(`${API_BASE}/notifications/read-all`, () => {
    return HttpResponse.json({ status: 'ok' });
  }),

  http.delete(`${API_BASE}/notifications/{notificationId}`, () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
