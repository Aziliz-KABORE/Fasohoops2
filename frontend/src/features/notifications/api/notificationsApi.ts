import { API_BASE, NOTIFICATION_ENDPOINTS, type Notification } from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export const notificationsApi = {
  list: async (): Promise<Notification[]> => {
    const res = await axiosClient.get<Notification[]>(`${API_BASE}${NOTIFICATION_ENDPOINTS.list}`);
    return res.data;
  },
  unreadCount: async (): Promise<number> => {
    const res = await axiosClient.get<number | { count: number }>(
      `${API_BASE}${NOTIFICATION_ENDPOINTS.unreadCount}`,
    );
    return typeof res.data === 'number' ? res.data : res.data.count;
  },
  detail: async (id: string): Promise<Notification> => {
    const res = await axiosClient.get<Notification>(
      `${API_BASE}${NOTIFICATION_ENDPOINTS.detail(id)}`,
    );
    return res.data;
  },
  markAsRead: async (id: string): Promise<Notification> => {
    const res = await axiosClient.put<Notification>(
      `${API_BASE}${NOTIFICATION_ENDPOINTS.markAsRead(id)}`,
    );
    return res.data;
  },
  markAllAsRead: async (): Promise<void> => {
    await axiosClient.put(`${API_BASE}${NOTIFICATION_ENDPOINTS.markAllAsRead}`);
  },
  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}${NOTIFICATION_ENDPOINTS.delete(id)}`);
  },
};
