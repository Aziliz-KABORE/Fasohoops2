import { afterEach, describe, expect, it, vi } from 'vitest';
import { createIdempotencyKey } from './idempotency';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('createIdempotencyKey', () => {
  it('utilise crypto.randomUUID quand il est disponible', () => {
    vi.stubGlobal('crypto', { randomUUID: vi.fn(() => 'uuid-from-crypto') });

    expect(createIdempotencyKey()).toBe('uuid-from-crypto');
  });

  it('retombe sur un UUID v4 généré localement sans crypto.randomUUID', () => {
    vi.stubGlobal('crypto', undefined);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    expect(createIdempotencyKey()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
