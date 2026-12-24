/**
 * @status VERIFIED
 * Contrat des notifications (étape 5 — E Events).
 */

export type NotificationType = 'EVENT' | 'OFFER' | 'MODERATION' | 'VALIDATION' | 'SYSTEM';

export interface Notification {
  id: string;
  accountId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  link: string | null;
  createdAt: string; // ISO 8601
  readAt: string | null; // ISO 8601
}

export const NOTIFICATION_ENDPOINTS = {
  list: '/notifications',
  unreadCount: '/notifications/unread-count',
  detail: (id: string) => `/notifications/${id}`,
  markAsRead: (id: string) => `/notifications/${id}/read`,
  markAllAsRead: '/notifications/read-all',
  delete: (id: string) => `/notifications/${id}`,
} as const;
