/**
 * @status PLAN
 * Contrat tuteur — le token d'invitation est envoyé dans le corps du POST,
 * jamais dans la query string (voir docs/backend-requirements.md).
 * TODO: vérifier la forme de la réponse dès que le contrôleur backend est exposé
 * dans /v3/api-docs ; le frontend ne dépend aujourd'hui que du statut HTTP.
 */
export const CONSENT_ENDPOINTS = {
  accept: '/consent/accept',
} as const;

export interface AcceptConsentRequest {
  token: string;
}
