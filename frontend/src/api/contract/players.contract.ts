/**
 * @status PLAN
 */
export type PlayerPosition =
  'POINT_GUARD' | 'SHOOTING_GUARD' | 'SMALL_FORWARD' | 'POWER_FORWARD' | 'CENTER';

export type PlayerLevel = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE' | 'SEMI_PRO' | 'PRO';

export interface PlayerSummary {
  id: string;
  fullName: string;
  position: PlayerPosition;
  level: PlayerLevel;
  heightCm: number | null;
  age: number | null;
  city: string;
  clubName: string | null;
  febbaLicensed: boolean;
  contactVisible: boolean;
  avatarUrl: string | null;
  pts: number;
  reb: number;
  ast: number;
}

export interface PlayerDetail extends PlayerSummary {
  weightKg: number | null;
  nationality: string;
  licenseNumber: string | null;
  bio: string;
  videoUrl: string | null;
  contactEmail?: string;
  contactPhone?: string;
}

export interface PlayerSearchParams {
  position?: PlayerPosition;
  level?: PlayerLevel;
  city?: string;
  q?: string;
  page?: number;
  size?: number;
}

export const PLAYER_ENDPOINTS = {
  list: '/players',
  detail: (id: string) => `/players/${id}`,
  me: '/players/me',
} as const;
