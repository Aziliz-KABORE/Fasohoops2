import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './authSchemas';

describe('auth schemas', () => {
  it('trims email before validating and returning it', () => {
    expect(loginSchema.parse({ email: '  player@example.bf  ', password: 'secret1' }).email).toBe(
      'player@example.bf',
    );
  });

  it('rejects invalid email addresses', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'secret1' }).success).toBe(false);
  });

  it('keeps role and registration password requirements', () => {
    const validRegistration = {
      role: 'PLAYER',
      fullName: 'Awa Kaboré',
      email: 'awa@example.bf',
      city: 'Ouagadougou',
      password: 'long-passphrase',
    };

    expect(registerSchema.safeParse(validRegistration).success).toBe(true);
    expect(registerSchema.safeParse({ ...validRegistration, role: 'ADMIN' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegistration, password: 'short' }).success).toBe(false);
  });
});
