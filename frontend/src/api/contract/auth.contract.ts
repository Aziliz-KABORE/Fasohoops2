/**
 * @status VERIFIED
 */
export type UserRole = 'PLAYER' | 'COACH' | 'GUARDIAN' | 'CLUB' | 'AGENT' | 'ADMIN';
export type AccountValidationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'NOT_APPLICABLE';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  validationStatus: AccountValidationStatus;
  rejectionReason?: string | null;
  emailVerified?: boolean;
  mfaEnabled?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string | null;
  user: AuthUser | null;
  mfaRequired: boolean;
  mfaEnrollmentRequired: boolean;
  mfaChallengeToken: string | null;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role: Exclude<UserRole, 'ADMIN'>;
  city: string;
  position?: string;
  level?: string;
  heightCm?: number;
  clubName?: string;
  league?: string;
  registrationNumber?: string;
  certificationLevel?: string;
  experienceYears?: number;
  specialty?: string;
  agencyName?: string;
  licenseNumber?: string;
}

export interface StatusMessageResponse {
  message: string;
}

export interface MfaEnrollmentResponse {
  secret: string;
  otpauthUri: string;
  backupCodes: string[];
}

export interface MfaVerifyRequest {
  mfaChallengeToken: string;
  code?: string;
  backupCode?: string;
}

export interface MfaConfirmRequest {
  code: string;
}

export interface MfaDisableRequest {
  currentPassword: string;
  code: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const AUTH_ENDPOINTS = {
  csrf: '/auth/csrf',
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
  emailVerify: '/auth/email/verify',
  emailResend: '/auth/email/resend',
  passwordForgot: '/auth/password/forgot',
  passwordReset: '/auth/password/reset',
  passwordChange: '/auth/password/change',
  mfaEnroll: '/auth/mfa/enroll',
  mfaConfirm: '/auth/mfa/confirm',
  mfaVerify: '/auth/mfa/verify',
  mfaDisable: '/auth/mfa/disable',
} as const;
