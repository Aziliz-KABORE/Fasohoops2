import { http, HttpResponse } from 'msw';
import { API_BASE } from '@/api/contract';

const buildMockNotifications = () => [
  {
    id: 'notif-1',
    accountId: 'mock-account-id',
    title: 'Nouvelle offre de recrutement',
    message: 'Un club a publié une offre de meneur senior.',
    type: 'OFFER' as const,
    isRead: false,
    link: '/club/offres',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    readAt: null,
  },
  {
    id: 'notif-2',
    accountId: 'mock-account-id',
    title: 'Événement à venir',
    message: 'Le match amical U18 a lieu dans 3 jours.',
    type: 'EVENT' as const,
    isRead: false,
    link: '/evenements',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    readAt: null,
  },
  {
    id: 'notif-3',
    accountId: 'mock-account-id',
    title: 'Compte validé',
    message: 'Votre compte a été homologué par la FEBBA.',
    type: 'VALIDATION' as const,
    isRead: true,
    link: '/profil',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    readAt: new Date(Date.now() - 86400000 + 1800000).toISOString(),
  },
];

export const notificationHandlers = [
  http.get(`${API_BASE}/notifications`, () => {
    return HttpResponse.json(buildMockNotifications());
  }),

  http.get(`${API_BASE}/notifications/unread-count`, () => {
    return HttpResponse.json(2);
  }),

  http.get(`${API_BASE}/notifications/:notificationId`, ({ params }) => {
    const notificationId = params['notificationId'] as string;
    const found = buildMockNotifications().find((n) => n.id === notificationId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'NOTIFICATION_NOT_FOUND', detail: 'Notification introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json(found);
  }),

  http.put(`${API_BASE}/notifications/:notificationId/read`, ({ params }) => {
    const notificationId = params['notificationId'] as string;
    const found = buildMockNotifications().find((n) => n.id === notificationId);
    if (!found) {
      return HttpResponse.json(
        { status: 404, code: 'NOTIFICATION_NOT_FOUND', detail: 'Notification introuvable.' },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      ...found,
      isRead: true,
      readAt: new Date().toISOString(),
    });
  }),

  http.put(`${API_BASE}/notifications/read-all`, () => {
    return new HttpResponse(null, { status: 204 });
  }),

  http.delete(`${API_BASE}/notifications/:notificationId`, () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
