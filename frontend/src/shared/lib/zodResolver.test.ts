import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { zodResolver } from './zodResolver';

describe('zodResolver (Zod v4)', () => {
  const schema = z.object({
    fullName: z.string().trim().min(2, 'Nom trop court.'),
    email: z.string().trim().pipe(z.email('E-mail invalide.')),
  });

  it('returns parsed data with empty errors when input is valid', async () => {
    const resolver = zodResolver(schema);
    const result = await resolver(
      { fullName: '  Awa Ouédraogo ', email: 'awa@fasohoops.bf' },
      undefined,
      { criteriaMode: 'firstError', fields: {}, shouldUseNativeValidation: false },
    );

    expect(result.errors).toEqual({});
    expect(result.values).toEqual({
      fullName: 'Awa Ouédraogo',
      email: 'awa@fasohoops.bf',
    });
  });

  it('maps Zod v4 issues to React Hook Form FieldErrors instead of throwing', async () => {
    const resolver = zodResolver(schema);
    const result = await resolver({ fullName: 'A', email: 'pas-un-email' }, undefined, {
      criteriaMode: 'firstError',
      fields: {},
      shouldUseNativeValidation: false,
    });

    expect(result.values).toEqual({});
    expect(result.errors).toMatchObject({
      fullName: { message: 'Nom trop court.' },
      email: { message: 'E-mail invalide.' },
    });
  });
});
