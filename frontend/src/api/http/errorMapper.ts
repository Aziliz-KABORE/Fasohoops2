import axios from 'axios';
import { fr } from '@/shared/i18n/fr';
import type { ApiError, AppError } from './types';

function isApiError(payload: unknown): payload is ApiError {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as Partial<ApiError>;
  return typeof candidate.code === 'string';
}

export function mapToAppError(error: unknown): AppError {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return {
        kind: 'TIMEOUT',
        status: 0,
        code: 'TIMEOUT',
        message: fr.errors.timeout,
        fieldErrors: {},
      };
    }

    if (!error.response) {
      return {
        kind: 'NETWORK',
        status: 0,
        code: 'NETWORK_ERROR',
        message: fr.errors.network,
        fieldErrors: {},
      };
    }

    const status = error.response.status;
    const data: unknown = error.response.data;
    const apiErr = isApiError(data) ? data : null;
    const fieldErrors: Record<string, string> = {};

    if (apiErr?.violations) {
      for (const v of apiErr.violations) {
        if (v.field && v.message) {
          fieldErrors[v.field] = v.message;
        }
      }
    }

    if (status === 401) {
      return {
        kind: 'UNAUTHORIZED',
        status,
        code: apiErr?.code ?? 'UNAUTHORIZED',
        message: fr.errors.unauthorized,
        fieldErrors,
      };
    }

    if (status === 403) {
      return {
        kind: 'FORBIDDEN',
        status,
        code: apiErr?.code ?? 'ACCESS_DENIED',
        message: apiErr?.detail ?? apiErr?.title ?? fr.errors.forbidden,
        fieldErrors,
      };
    }

    if (status === 404) {
      return {
        kind: 'NOT_FOUND',
        status,
        code: apiErr?.code ?? 'NOT_FOUND',
        message: apiErr?.detail ?? apiErr?.title ?? fr.errors.notFound,
        fieldErrors,
      };
    }

    if (status === 400 || status === 422) {
      return {
        kind: 'VALIDATION',
        status,
        code: apiErr?.code ?? 'VALIDATION_FAILED',
        message: apiErr?.detail ?? apiErr?.title ?? fr.errors.validation,
        fieldErrors,
      };
    }

    if (status >= 500) {
      return {
        kind: 'SERVER',
        status,
        code: apiErr?.code ?? 'INTERNAL_ERROR',
        message: fr.errors.generic,
        fieldErrors: {},
      };
    }
  }

  return {
    kind: 'UNKNOWN',
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: fr.errors.generic,
    fieldErrors: {},
  };
}
