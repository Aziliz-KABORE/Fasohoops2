import type { AccountValidationStatus } from './auth.contract';

/**
 * @status PLAN
 */
export type PlayerPosition =
  'POINT_GUARD' | 'SHOOTING_GUARD' | 'SMALL_FORWARD' | 'POWER_FORWARD' | 'CENTER';

export type PlayerLevel = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE' | 'SEMI_PRO' | 'PRO';

export type VisibilityStatus = 'NOT_VISIBLE' | 'VISIBLE';

export type PlayerModerationStatus =
  | 'PUBLISHED'
  | 'HIDDEN'
  | 'APPEAL_REQUESTED'
  | 'UNDER_REVIEW'
  | 'REJECTED'
  | 'REINSTATED'
  | 'REJECTION_CONFIRMED';

export type PlayerVisibilityBlocker =
  | 'EMAIL_VERIFICATION_REQUIRED'
  | 'GUARDIAN_CONSENT_REQUIRED'
  | 'VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED';

export interface PlayerOwnerProfile {
  viewType: 'owner';
  id: string;
  displayName: string;
  visibilityStatus: VisibilityStatus;
  accountValidationStatus: AccountValidationStatus;
  moderationStatus: PlayerModerationStatus;
  visibilityBlockers: PlayerVisibilityBlocker[];
  emailVerified: boolean;
  rejectionReason: string | null;
  reviewRequestAllowed: boolean;
  contactVisible: boolean;
  visibilityRequested: boolean;
  position: PlayerPosition | null;
  level: PlayerLevel | null;
  heightCm: number | null;
  city: string | null;
  bio: string | null;
  goals: string[];
}

export interface PlayerOwnerUpdate {
  /** Date déclarée privée (YYYY-MM-DD), jamais renvoyée par l'API. */
  birthDate?: string | null;
  position: PlayerPosition | null;
  level: PlayerLevel | null;
  heightCm: number | null;
  city: string | null;
  bio: string | null;
  visibilityRequested: boolean;
  goals: string[];
}

export interface PlayerReviewRequest {
  reason: string;
}

export interface ModerationResult {
  moderationStatus: PlayerModerationStatus;
}

// Synthèse publique/recruteur alignée sur PlayersDirectoryController & MSW mocks
export interface PlayerSummary {
  id: string;
  displayName?: string;
  fullName: string;
  position: PlayerPosition | null;
  level: PlayerLevel | null;
  heightCm: number | null;
  age?: number | null;
  city: string | null;
  clubName: string | null;
  febbaLicensed: boolean;
  contactVisible: boolean;
  avatarUrl: string | null;
  pts?: number | null;
  reb?: number | null;
  ast?: number | null;
}

export type PortfolioMediaKind = 'IMAGE' | 'VIDEO';

export interface UserPortfolioItem {
  id: string;
  mediaKind: PortfolioMediaKind;
  mediaUrl: string;
  title: string;
  category: string;
  description: string | null;
  createdAt?: string;
}

export interface UserAchievement {
  id: string;
  title: string;
  season: string | null;
  category: string;
  highlightStat: string | null;
  description: string | null;
  createdAt?: string;
}

export interface UserFullProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
  validationStatus: AccountValidationStatus;
  city: string | null;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  clubName: string | null;
  league: string | null;
  registrationNumber: string | null;
  certificationLevel: string | null;
  experienceYears: number | null;
  specialty: string | null;
  agencyName: string | null;
  licenseNumber: string | null;
  achievements: UserAchievement[];
  portfolio: UserPortfolioItem[];
}

export interface PlayerDetail extends PlayerSummary {
  weightKg: number | null;
  nationality: string;
  licenseNumber?: string | null;
  bio: string | null;
  videoUrl: string | null;
  goals?: string[];
  achievements?: UserAchievement[];
  portfolio?: UserPortfolioItem[];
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
  meReviewRequests: '/players/me/review-requests',
} as const;

export const PROFILE_ENDPOINTS = {
  me: '/profile/me',
  avatar: '/profile/me/avatar',
  mediaUpload: '/profile/me/media/upload',
  mediaLink: '/profile/me/media/link',
  portfolioItem: (id: string) => `/profile/me/portfolio/${id}`,
  achievements: '/profile/me/achievements',
  achievementItem: (id: string) => `/profile/me/achievements/${id}`,
} as const;
