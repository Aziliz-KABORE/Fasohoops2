import type { AuthUser, UserRole } from '@/api/contract';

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
  coachDashboard: '/coach/tableau-de-bord',
  agentDashboard: '/agent/tableau-de-bord',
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
    case 'COACH':
      return ROUTES.coachDashboard;
    case 'AGENT':
      return ROUTES.agentDashboard;
    case 'GUARDIAN':
      return ROUTES.guardianConsents;
    case 'PLAYER':
      return ROUTES.dashboard;
  }
}

export function isSafeInternalPath(path: string | null | undefined): path is string {
  if (!path) return false;
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return false;
  const pathname = path.split(/[?#]/)[0] ?? '';
  if (
    pathname === ROUTES.home ||
    pathname === ROUTES.login ||
    pathname === ROUTES.register ||
    pathname === ROUTES.forbidden
  ) {
    return false;
  }
  return true;
}

export function canRoleAccessRoute(role: UserRole, path: string): boolean {
  const pathname = path.split(/[?#]/)[0] ?? '';
  if (pathname.startsWith('/admin')) return role === 'ADMIN';
  if (pathname.startsWith('/club')) return role === 'CLUB';
  if (pathname.startsWith('/coach')) return role === 'COACH';
  if (pathname.startsWith('/agent')) return role === 'AGENT';
  if (pathname.startsWith('/tuteur')) return role === 'GUARDIAN';
  if (pathname === ROUTES.dashboard) return role === 'PLAYER';
  return true;
}

/**
 * Redirection post-authentification centralisée :
 * respecte `?from=` uniquement s'il s'agit d'un chemin interne sûr et autorisé pour le rôle,
 * sinon redirige vers le tableau de bord dédié du rôle.
 */
export function getPostLoginRedirect(user: Pick<AuthUser, 'role'>, from?: string | null): string {
  if (isSafeInternalPath(from) && canRoleAccessRoute(user.role, from)) {
    return from;
  }
  return getHomeRouteForRole(user.role);
}

export function readRedirectFromSearch(search: string): string | null {
  if (!search) return null;
  return new URLSearchParams(search).get('from');
}
