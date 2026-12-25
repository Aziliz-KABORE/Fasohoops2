import {
  API_BASE,
  STATS_ENDPOINTS,
  type AdminValidationItem,
  type ApplicationStage,
  type ClubOffer,
  type ClubSquad,
  type ClubTeamMember,
  type ContactCandidate,
  type MessageItem,
  type MessageThreadDto,
  type OfferApplication,
  type OwnerAnalyticsDto,
  type PlatformStatsOverview,
  type PlayerPosition,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import type { PageResponse } from '@/api/http/types';

export const statsApi = {
  getOverview: async (): Promise<PlatformStatsOverview> => {
    const res = await axiosClient.get<PlatformStatsOverview>(
      `${API_BASE}${STATS_ENDPOINTS.overview}`,
    );
    return res.data;
  },
};

export const clubPlatformApi = {
  listOffers: async (params?: {
    position?: string;
    level?: string;
    clubId?: string;
  }): Promise<ClubOffer[]> => {
    const res = await axiosClient.get<PageResponse<ClubOffer> | ClubOffer[]>(
      `${API_BASE}/clubs/offers`,
      { params },
    );
    return Array.isArray(res.data) ? res.data : res.data.content;
  },
  applyToOffer: async (offerId: string, motivation: string): Promise<OfferApplication> => {
    const res = await axiosClient.post<OfferApplication>(
      `${API_BASE}/clubs/offers/${offerId}/apply`,
      { motivation },
    );
    return res.data;
  },
  listMyApplications: async (): Promise<OfferApplication[]> => {
    const res = await axiosClient.get<OfferApplication[]>(
      `${API_BASE}/clubs/offers/my-applications`,
    );
    return res.data;
  },
  listReceivedApplications: async (): Promise<OfferApplication[]> => {
    const res = await axiosClient.get<OfferApplication[]>(`${API_BASE}/clubs/offers/applications`);
    return res.data;
  },
  updateApplicationStage: async (
    applicationId: string,
    stage: ApplicationStage,
  ): Promise<OfferApplication> => {
    const res = await axiosClient.patch<OfferApplication>(
      `${API_BASE}/clubs/offers/applications/${applicationId}/stage`,
      { stage },
    );
    return res.data;
  },
  listTeamMembers: async (): Promise<ClubTeamMember[]> => {
    const res = await axiosClient.get<ClubTeamMember[]>(`${API_BASE}/clubs/teams`);
    return res.data;
  },
  addTeamMember: async (payload: {
    fullName: string;
    position: PlayerPosition;
    squad: ClubSquad;
    heightCm?: number | null;
    jerseyNumber?: number | null;
    febbaLicensed?: boolean;
  }): Promise<ClubTeamMember> => {
    const res = await axiosClient.post<ClubTeamMember>(`${API_BASE}/clubs/teams/members`, payload);
    return res.data;
  },
  removeTeamMember: async (memberId: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}/clubs/teams/members/${memberId}`);
  },
};

export const adminValidationsApi = {
  analytics: async (): Promise<OwnerAnalyticsDto> => {
    const res = await axiosClient.get<OwnerAnalyticsDto>(`${API_BASE}/admin/validations/analytics`);
    return res.data;
  },
  list: async (status?: string): Promise<AdminValidationItem[]> => {
    const res = await axiosClient.get<AdminValidationItem[]>(`${API_BASE}/admin/validations`, {
      params: status && status !== 'ALL' ? { status } : undefined,
    });
    return res.data;
  },
  approve: async (accountId: string): Promise<AdminValidationItem> => {
    const res = await axiosClient.post<AdminValidationItem>(
      `${API_BASE}/admin/validations/${accountId}/approve`,
    );
    return res.data;
  },
  reject: async (accountId: string, reason: string): Promise<AdminValidationItem> => {
    const res = await axiosClient.post<AdminValidationItem>(
      `${API_BASE}/admin/validations/${accountId}/reject`,
      { reason },
    );
    return res.data;
  },
};

export const messagingApi = {
  listThreads: async (): Promise<MessageThreadDto[]> => {
    const res = await axiosClient.get<MessageThreadDto[]>(`${API_BASE}/messages/threads`);
    return res.data;
  },
  listContacts: async (): Promise<ContactCandidate[]> => {
    const res = await axiosClient.get<ContactCandidate[]>(`${API_BASE}/messages/contacts`);
    return res.data;
  },
  startThread: async (payload: {
    recipientAccountId: string;
    subject?: string;
    initialMessage: string;
  }): Promise<MessageThreadDto> => {
    const res = await axiosClient.post<MessageThreadDto>(`${API_BASE}/messages/threads`, payload);
    return res.data;
  },
  sendMessage: async (threadId: string, body: string): Promise<MessageItem> => {
    const res = await axiosClient.post<MessageItem>(
      `${API_BASE}/messages/threads/${threadId}/messages`,
      { body },
    );
    return res.data;
  },
};
