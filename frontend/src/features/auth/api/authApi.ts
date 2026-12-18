import {
  API_BASE,
  AUTH_ENDPOINTS,
  type ChangePasswordRequest,
  type LoginRequest,
  type LoginResponse,
  type MfaConfirmRequest,
  type MfaDisableRequest,
  type MfaEnrollmentResponse,
  type MfaVerifyRequest,
  type RegisterRequest,
  type ResetPasswordRequest,
  type StatusMessageResponse,
} from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';

export async function loginApi(payload: LoginRequest): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>(`${API_BASE}${AUTH_ENDPOINTS.login}`, payload);
  return res.data;
}

export async function registerApi(payload: RegisterRequest): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.register}`,
    payload,
  );
  return res.data;
}

export async function logoutApi(): Promise<void> {
  await axiosClient.post(`${API_BASE}${AUTH_ENDPOINTS.logout}`);
}

export async function verifyMfaApi(payload: MfaVerifyRequest): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.mfaVerify}`,
    payload,
  );
  return res.data;
}

export async function enrollMfaApi(): Promise<MfaEnrollmentResponse> {
  const res = await axiosClient.post<MfaEnrollmentResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.mfaEnroll}`,
  );
  return res.data;
}

export async function confirmMfaApi(payload: MfaConfirmRequest): Promise<LoginResponse> {
  const res = await axiosClient.post<LoginResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.mfaConfirm}`,
    payload,
  );
  return res.data;
}

export async function disableMfaApi(payload: MfaDisableRequest): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.mfaDisable}`,
    payload,
  );
  return res.data;
}

export async function verifyEmailApi(token: string): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.emailVerify}`,
    { token },
  );
  return res.data;
}

export async function resendEmailVerificationApi(email: string): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.emailResend}`,
    { email },
  );
  return res.data;
}

export async function forgotPasswordApi(email: string): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.passwordForgot}`,
    { email },
  );
  return res.data;
}

export async function resetPasswordApi(
  payload: ResetPasswordRequest,
): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.passwordReset}`,
    payload,
  );
  return res.data;
}

export async function changePasswordApi(
  payload: ChangePasswordRequest,
): Promise<StatusMessageResponse> {
  const res = await axiosClient.post<StatusMessageResponse>(
    `${API_BASE}${AUTH_ENDPOINTS.passwordChange}`,
    payload,
  );
  return res.data;
}
