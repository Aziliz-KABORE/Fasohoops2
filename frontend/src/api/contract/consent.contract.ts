/**
 * @status VERIFIED
 * Contrat tuteur — aligné sur GuardianConsentController.
 */
export const CONSENT_ENDPOINTS = {
  accept: '/consent/accept',
  list: '/guardian/consents',
  revoke: (playerId: string) => `/guardian/consents/${playerId}/revoke`,
} as const;

export interface AcceptConsentRequest {
  token: string;
  consentVersion?: string;
  relationship?: 'PARENT' | 'LEGAL_GUARDIAN';
}

export interface GuardianConsentRecord {
  id: string;
  playerAccountId: string;
  guardianAccountId: string;
  consentVersion: string;
  status: 'GRANTED' | 'REVOKED';
  grantedAt: string;
  revokedAt: string | null;
}
