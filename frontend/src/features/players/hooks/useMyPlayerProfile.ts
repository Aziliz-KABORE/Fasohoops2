import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PlayerOwnerUpdate } from '@/api/contract';
import {
  fetchMyPlayerProfile,
  requestMyPlayerProfileReview,
  updateMyPlayerProfile,
} from '../api/playersApi';

export const MY_PLAYER_PROFILE_KEY = ['players', 'me'] as const;

export function useMyPlayerProfile(enabled = true) {
  return useQuery({
    queryKey: MY_PLAYER_PROFILE_KEY,
    queryFn: fetchMyPlayerProfile,
    enabled,
  });
}

export function useRequestMyPlayerProfileReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => requestMyPlayerProfileReview(reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MY_PLAYER_PROFILE_KEY }),
  });
}

export function useUpdateMyPlayerProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PlayerOwnerUpdate) => updateMyPlayerProfile(data),
    onSuccess: (profile) => queryClient.setQueryData(MY_PLAYER_PROFILE_KEY, profile),
  });
}
