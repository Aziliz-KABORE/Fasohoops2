/**
 * @status VERIFIED
 */
export type UserRole = 'PLAYER' | 'COACH' | 'GUARDIAN' | 'CLUB' | 'AGENT' | 'ADMIN';
export type AccountValidationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  validationStatus: AccountValidationStatus;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  role: Exclude<UserRole, 'ADMIN'>;
  city: string;
}

export const AUTH_ENDPOINTS = {
  csrf: '/auth/csrf',
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
} as const;
