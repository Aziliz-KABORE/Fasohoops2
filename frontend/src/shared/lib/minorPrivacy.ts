/**
 * Présentation uniquement : le backend reste l'unique autorité sur `contactVisible`.
 * Le frontend ne déduit jamais la visibilité à partir de l'âge.
 */
export function getMinorContactLabel(contactVisible: boolean): string {
  return contactVisible
    ? 'Coordonnées vérifiées disponibles'
    : 'Coordonnées protégées (mineur ou compte non homologué)';
}
