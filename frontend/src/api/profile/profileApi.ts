import {
  API_BASE,
  PROFILE_ENDPOINTS,
  type PortfolioMediaKind,
  type UserAchievement,
  type UserFullProfile,
  type UserPortfolioItem,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export interface UpdateUniversalProfilePayload {
  fullName?: string | null;
  city?: string | null;
  bio?: string | null;
  phone?: string | null;
  clubName?: string | null;
  league?: string | null;
  registrationNumber?: string | null;
  certificationLevel?: string | null;
  experienceYears?: number | null;
  specialty?: string | null;
  agencyName?: string | null;
  licenseNumber?: string | null;
}

export const userProfileApi = {
  getMyProfile: async (): Promise<UserFullProfile> => {
    const res = await axiosClient.get<UserFullProfile>(`${API_BASE}${PROFILE_ENDPOINTS.me}`);
    return res.data;
  },

  updateMyProfile: async (payload: UpdateUniversalProfilePayload): Promise<UserFullProfile> => {
    const res = await axiosClient.put<UserFullProfile>(
      `${API_BASE}${PROFILE_ENDPOINTS.me}`,
      payload,
    );
    return res.data;
  },

  uploadAvatar: async (file: File): Promise<{ assetId: string; mediaUrl: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosClient.post<{ assetId: string; mediaUrl: string }>(
      `${API_BASE}${PROFILE_ENDPOINTS.avatar}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 45_000,
      },
    );
    return res.data;
  },

  uploadPortfolioMedia: async (params: {
    file: File;
    title: string;
    category?: string;
    description?: string;
  }): Promise<UserPortfolioItem> => {
    const formData = new FormData();
    formData.append('file', params.file);
    const res = await axiosClient.post<UserPortfolioItem>(
      `${API_BASE}${PROFILE_ENDPOINTS.mediaUpload}`,
      formData,
      {
        params: {
          title: params.title,
          category: params.category,
          description: params.description,
        },
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60_000,
      },
    );
    return res.data;
  },

  addPortfolioLink: async (payload: {
    mediaKind: PortfolioMediaKind;
    mediaUrl: string;
    title: string;
    category?: string;
    description?: string;
  }): Promise<UserPortfolioItem> => {
    const res = await axiosClient.post<UserPortfolioItem>(
      `${API_BASE}${PROFILE_ENDPOINTS.mediaLink}`,
      payload,
    );
    return res.data;
  },

  deletePortfolioItem: async (itemId: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}${PROFILE_ENDPOINTS.portfolioItem(itemId)}`);
  },

  addAchievement: async (payload: {
    title: string;
    season?: string;
    category?: string;
    highlightStat?: string;
    description?: string;
  }): Promise<UserAchievement> => {
    const res = await axiosClient.post<UserAchievement>(
      `${API_BASE}${PROFILE_ENDPOINTS.achievements}`,
      payload,
    );
    return res.data;
  },

  deleteAchievement: async (achievementId: string): Promise<void> => {
    await axiosClient.delete(`${API_BASE}${PROFILE_ENDPOINTS.achievementItem(achievementId)}`);
  },
};
