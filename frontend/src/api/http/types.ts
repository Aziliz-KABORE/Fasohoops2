export interface ApiValidationError {
  field: string;
  rejectedValue?: unknown;
  message: string;
}

export interface ApiError {
  type?: string;
  title?: string;
  status: number;
  code: string;
  message: string;
  instance?: string;
  timestamp?: string;
  violations?: ApiValidationError[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export type AppErrorKind =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'SERVER'
  | 'UNKNOWN';

export interface AppError {
  kind: AppErrorKind;
  status: number;
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
}
