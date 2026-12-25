import {
  API_BASE,
  EVENT_ENDPOINTS,
  type Event,
  type EventCreateRequest,
  type EventSearchParams,
  type EventUpdateRequest,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import type { PageResponse } from '@/api/http/types';

export const eventsApi = {
  list: async (params?: EventSearchParams): Promise<Event[]> => {
    const res = await axiosClient.get<PageResponse<Event> | Event[]>(
      `${API_BASE}${EVENT_ENDPOINTS.list}`,
      { params },
    );
    return Array.isArray(res.data) ? res.data : res.data.content;
  },
  detail: async (id: string): Promise<Event> => {
    const res = await axiosClient.get<Event>(`${API_BASE}${EVENT_ENDPOINTS.detail(id)}`);
    return res.data;
  },
  create: async (body: EventCreateRequest): Promise<Event> => {
    const res = await axiosClient.post<Event>(`${API_BASE}${EVENT_ENDPOINTS.list}`, body);
    return res.data;
  },
  update: async (id: string, body: EventUpdateRequest): Promise<Event> => {
    const res = await axiosClient.put<Event>(`${API_BASE}${EVENT_ENDPOINTS.detail(id)}`, body);
    return res.data;
  },
  delete: async (id: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}${EVENT_ENDPOINTS.detail(id)}`);
  },
  myRegistrations: async (): Promise<string[]> => {
    const res = await axiosClient.get<string[]>(
      `${API_BASE}${EVENT_ENDPOINTS.list}/my-registrations`,
    );
    return res.data;
  },
  register: async (
    id: string,
  ): Promise<{ eventId: string; registered: boolean; registeredCount: number }> => {
    const res = await axiosClient.post<{
      eventId: string;
      registered: boolean;
      registeredCount: number;
    }>(`${API_BASE}${EVENT_ENDPOINTS.detail(id)}/register`);
    return res.data;
  },
  unregister: async (
    id: string,
  ): Promise<{ eventId: string; registered: boolean; registeredCount: number }> => {
    const res = await axiosClient.delete<{
      eventId: string;
      registered: boolean;
      registeredCount: number;
    }>(`${API_BASE}${EVENT_ENDPOINTS.detail(id)}/register`);
    return res.data;
  },
};
