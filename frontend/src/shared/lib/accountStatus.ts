import type { AuthUser } from '@/api/contract';

export interface StatusCapabilities {
  isPending: boolean;
  isApproved: boolean;
  isRejected: boolean;
  canPublishOffers: boolean;
  canAccessMinors: boolean;
  canMutate: boolean;
}

export function getStatusCapabilities(
  user: Pick<AuthUser, 'role' | 'validationStatus'> | null | undefined,
): StatusCapabilities {
  if (user?.role === 'GUARDIAN') {
    return {
      isPending: false,
      isApproved: true,
      isRejected: false,
      canPublishOffers: false,
      canAccessMinors: true,
      canMutate: true,
    };
  }

  const status = user?.validationStatus ?? 'PENDING';
  const isApproved = status === 'APPROVED' || status === 'NOT_APPLICABLE';
  return {
    isPending: status === 'PENDING',
    isApproved,
    isRejected: status === 'REJECTED',
    canPublishOffers: isApproved,
    canAccessMinors: isApproved,
    canMutate: isApproved,
  };
}
