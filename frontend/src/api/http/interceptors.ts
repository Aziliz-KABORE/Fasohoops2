import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_BASE, AUTH_ENDPOINTS } from '@/api/contract';
import { axiosClient } from './axiosClient';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface TokenBridge {
  getAccessToken: () => string | null;
  setAccessToken: (token: string | null) => void;
  onSessionExpired: () => void;
}

const NOOP_BRIDGE: TokenBridge = {
  getAccessToken: () => null,
  setAccessToken: () => {},
  onSessionExpired: () => {},
};

let bridge: TokenBridge = NOOP_BRIDGE;

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (err: unknown) => void;
}> = [];

function flushQueue(error: unknown, token: string | null): void {
  for (const item of pendingQueue) {
    if (error) {
      item.reject(error);
    } else {
      item.resolve(token);
    }
  }
  pendingQueue = [];
}

let interceptorsInstalled = false;
let requestInterceptorId: number | null = null;
let responseInterceptorId: number | null = null;

export function setupHttpInterceptors(tokenBridge: TokenBridge): void {
  bridge = tokenBridge;
  if (interceptorsInstalled) {
    return;
  }
  interceptorsInstalled = true;

  requestInterceptorId = axiosClient.interceptors.request.use((config) => {
    const token = bridge.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  responseInterceptorId = axiosClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as RetryableRequestConfig | undefined;
      const status = error.response?.status;

      const isRefreshCall = originalRequest?.url?.includes(AUTH_ENDPOINTS.refresh) ?? false;
      const isLoginCall = originalRequest?.url?.includes(AUTH_ENDPOINTS.login) ?? false;

      if (
        status !== 401 ||
        !originalRequest ||
        originalRequest._retry ||
        isRefreshCall ||
        isLoginCall
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then((newToken) => {
          if (newToken) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return axiosClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axiosClient.post<{ accessToken: string }>(
          `${API_BASE}${AUTH_ENDPOINTS.refresh}`,
        );
        const newToken = res.data.accessToken;
        bridge.setAccessToken(newToken);
        flushQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return await axiosClient(originalRequest);
      } catch (refreshError) {
        bridge.setAccessToken(null);
        flushQueue(refreshError, null);
        bridge.onSessionExpired();
        throw refreshError instanceof Error ? refreshError : new Error('Session expired');
      } finally {
        isRefreshing = false;
      }
    },
  );
}

/**
 * Retire les intercepteurs et réinitialise l'état de refresh.
 * Réservé aux tests et aux remontages : le flux applicatif continue d'utiliser setupHttpInterceptors.
 */
export function resetHttpInterceptors(): void {
  if (requestInterceptorId !== null) {
    axiosClient.interceptors.request.eject(requestInterceptorId);
    requestInterceptorId = null;
  }
  if (responseInterceptorId !== null) {
    axiosClient.interceptors.response.eject(responseInterceptorId);
    responseInterceptorId = null;
  }

  interceptorsInstalled = false;
  isRefreshing = false;
  flushQueue(new Error('Intercepteurs HTTP réinitialisés'), null);
  bridge = NOOP_BRIDGE;
}
