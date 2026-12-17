/**
 * @status PLAN
 * Contrat API centralisé — FasoHoops.BF.
 * TODO: Régénérer automatiquement via `openapi-typescript` dès que `/v3/api-docs`
 * exposera les contrôleurs métier du backend Spring Boot.
 */
export const API_BASE = '/api/v1' as const;

export * from './auth.contract';
export * from './consent.contract';
export * from './players.contract';
export * from './payments.contract';
