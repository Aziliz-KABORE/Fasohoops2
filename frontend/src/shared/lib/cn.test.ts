import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('fusionne les classes utilitaires en conservant la dernière valeur conflicting', () => {
    expect(cn('px-2 text-sm', 'px-4', ['text-lg'])).toBe('px-4 text-lg');
  });

  it('ignore les valeurs fausses et les tableaux vides', () => {
    expect(cn('block', false && 'hidden', undefined, null, [], 'rounded-lg')).toBe(
      'block rounded-lg',
    );
  });
});
