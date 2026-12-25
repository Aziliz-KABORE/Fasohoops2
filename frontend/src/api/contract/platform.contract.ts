/**
 * @status VERIFIED
 * Contrats clubs, offres, candidatures, effectifs, messagerie et validations FEBBA.
 */
import type { UserRole } from './auth.contract';
import type { PlayerLevel, PlayerPosition } from './players.contract';

export interface ClubOffer {
  id: string;
  clubAccountId: string;
  title: string;
  position: PlayerPosition;
  level: PlayerLevel;
  description: string;
  createdAt: string;
  updatedAt: string;
  clubName?: string | null;
  city?: string | null;
  applicantsCount?: number;
}

export type ApplicationStage = 'NEW' | 'SHORTLISTED' | 'TRIAL_INVITED' | 'REJECTED';

export interface OfferApplication {
  id: string;
  offerId: string;
  offerTitle: string;
  applicantAccountId: string;
  applicantName: string;
  applicantCity: string;
  motivation: string;
  stage: ApplicationStage;
  createdAt: string;
}

export type ClubSquad = 'SENIOR_ELITE' | 'U18_ESPOIRS';

export interface ClubTeamMember {
  id: string;
  playerAccountId: string | null;
  fullName: string;
  position: PlayerPosition;
  squad: ClubSquad;
  heightCm: number | null;
  jerseyNumber: number | null;
  febbaLicensed: boolean;
  createdAt: string;
}

export interface AdminValidationItem {
  id: string;
  entityName: string;
  role: Exclude<UserRole, 'PLAYER' | 'GUARDIAN' | 'ADMIN'>;
  city: string;
  submittedAt: string;
  documentRef: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes: string | null;
}

export interface OwnerAnalyticsDto {
  totalAccounts: number;
  newUsers24h: number;
  newUsers7d: number;
  newUsers30d: number;
  emailVerifiedCount: number;
  mfaEnabledCount: number;
  byRole: Record<string, number>;
  byStatus: Record<string, number>;
  totalOffers: number;
  totalApplications: number;
  totalEvents: number;
  totalEventRegistrations: number;
  totalMessages: number;
  activeConsents: number;
  generatedAt: string;
}

export interface MessageItem {
  id: string;
  sender: 'me' | 'them';
  text: string;
  createdAt: string;
}

export interface MessageThreadDto {
  id: string;
  contactId: string;
  contactName: string;
  contactRole: string;
  clubOrOrg: string;
  verified: boolean;
  unreadCount: number;
  lastTimestamp: string;
  messages: MessageItem[];
}

export interface ContactCandidate {
  id: string;
  displayName: string;
  role: string;
  city: string;
}
