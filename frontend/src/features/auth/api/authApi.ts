import {
  API_BASE,
  AUTH_ENDPOINTS,
  type LoginRequest,
  type LoginResponse,
  type RegisterRequest,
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
