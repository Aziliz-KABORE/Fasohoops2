import { describe, expect, it } from 'vitest';
import { getMinorContactLabel } from './minorPrivacy';

describe('getMinorContactLabel', () => {
  it('affiche les coordonnées comme disponibles uniquement quand l’API les autorise', () => {
    expect(getMinorContactLabel(true)).toBe('Coordonnées vérifiées disponibles');
  });

  it('masque les coordonnées quand contactVisible est faux', () => {
    expect(getMinorContactLabel(false)).toBe(
      'Coordonnées protégées (mineur ou compte non homologué)',
    );
  });
});
