/**
 * @status VERIFIED
 * Contrat statistiques temps réel — FasoHoops.BF.
 */

export interface CityTalentStat {
  city: string;
  players: number;
  clubs: number;
  sharePct: number;
}

export interface CategoryCount {
  key: string;
  count: number;
}

export interface ClubActivityStat {
  clubId: string;
  clubName: string;
  city: string;
  activeOffers: number;
  eventsCount: number;
  applicationsReceived: number;
}

export interface PlatformStatsOverview {
  totalPlayers: number;
  visiblePlayers: number;
  approvedClubs: number;
  approvedCoaches: number;
  approvedAgents: number;
  activeOffers: number;
  upcomingEvents: number;
  activeConsents: number;
  activeCitiesCount: number;
  totalRegistrations: number;
  byCity: CityTalentStat[];
  byPosition: CategoryCount[];
  byLevel: CategoryCount[];
  topActiveClubs: ClubActivityStat[];
  generatedAt: string;
}

export const STATS_ENDPOINTS = {
  overview: '/stats/overview',
} as const;
