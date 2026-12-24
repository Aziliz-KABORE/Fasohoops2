import type { UserRole } from '@/api/contract';

export const ROUTES = {
  home: '/',
  login: '/connexion',
  register: '/inscription',
  players: '/joueurs',
  playerDetailPath: '/joueurs/:id',
  playerDetail: (id: string) => `/joueurs/${encodeURIComponent(id)}`,
  offers: '/recrutement',
  events: '/evenements',
  stats: '/statistiques',
  subscriptions: '/abonnements',
  paymentReturn: '/paiement/retour',
  consentAccept: '/consentement/accepter',
  guardianConsents: '/tuteur/consentements',
  profile: '/profil',
  dashboard: '/tableau-de-bord',
  clubDashboard: '/club/tableau-de-bord',
  clubTeams: '/club/equipes',
  clubOffers: '/club/offres',
  messages: '/messages',
  notifications: '/notifications',
  adminValidations: '/admin/validations',
  forbidden: '/acces-refuse',
} as const;

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return ROUTES.adminValidations;
    case 'CLUB':
      return ROUTES.clubDashboard;
    case 'GUARDIAN':
      return ROUTES.guardianConsents;
    case 'PLAYER':
    case 'COACH':
    case 'AGENT':
      return ROUTES.dashboard;
  }
}
