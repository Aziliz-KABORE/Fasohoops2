import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { mapToAppError } from './errorMapper';

describe('mapToAppError', () => {
  it('traduit une erreur RFC 7807 422 avec violations', () => {
    const err = new AxiosError('Validation', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data: {
        status: 422,
        code: 'VALIDATION_FAILED',
        message: 'Champs invalides',
        violations: [{ field: 'email', message: 'Format invalide' }],
      },
    });

    const mapped = mapToAppError(err);
    expect(mapped.kind).toBe('VALIDATION');
    expect(mapped.code).toBe('VALIDATION_FAILED');
    expect(mapped.fieldErrors['email']).toBe('Format invalide');
  });

  it('masque les détails internes sur une 500', () => {
    const err = new AxiosError('Server', 'ERR_BAD_RESPONSE', undefined, undefined, {
      status: 500,
      statusText: 'Internal Server Error',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data: { status: 500, code: 'INTERNAL_ERROR', message: 'SQL Exception...' },
    });

    const mapped = mapToAppError(err);
    expect(mapped.kind).toBe('SERVER');
    expect(mapped.message).not.toContain('SQL');
  });
});
