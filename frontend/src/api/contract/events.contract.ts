/**
 * @status VERIFIED
 * Contrat des événements (étape 5 — E Events).
 */

export type EventType = 'MATCH' | 'TRAINING' | 'TOURNAMENT' | 'MEETING' | 'OTHER';

export interface Event {
  id: string;
  clubAccountId: string;
  title: string;
  description: string;
  eventType: EventType;
  startAt: string; // ISO 8601
  endAt: string; // ISO 8601
  location: string;
  city: string;
  isPublic: boolean;
  maxParticipants: number | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  organizerName?: string | null;
  registeredCount?: number;
}

export interface EventCreateRequest {
  title: string;
  description: string;
  eventType: EventType;
  startAt: string;
  endAt: string;
  location: string;
  city: string;
  isPublic: boolean;
  maxParticipants: number | null;
}

export interface EventUpdateRequest {
  title?: string;
  description?: string;
  eventType?: EventType;
  startAt?: string;
  endAt?: string;
  location?: string;
  city?: string;
  isPublic?: boolean;
  maxParticipants: number | null;
}

export interface EventSearchParams {
  eventType?: EventType;
  city?: string;
  isPublic?: boolean;
  page?: number;
  size?: number;
}

export const EVENT_ENDPOINTS = {
  list: '/events',
  detail: (id: string) => `/events/${id}`,
} as const;
