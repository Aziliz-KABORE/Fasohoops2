import { describe, expect, it } from 'vitest';
import {
  canRoleAccessRoute,
  getHomeRouteForRole,
  getPostLoginRedirect,
  isSafeInternalPath,
  ROUTES,
} from './routes';

describe('Centralized post-login routing', () => {
  it('attribue un tableau de bord dédié à chacun des 6 rôles', () => {
    expect(getHomeRouteForRole('PLAYER')).toBe(ROUTES.dashboard);
    expect(getHomeRouteForRole('CLUB')).toBe(ROUTES.clubDashboard);
    expect(getHomeRouteForRole('COACH')).toBe(ROUTES.coachDashboard);
    expect(getHomeRouteForRole('AGENT')).toBe(ROUTES.agentDashboard);
    expect(getHomeRouteForRole('ADMIN')).toBe(ROUTES.adminValidations);
    expect(getHomeRouteForRole('GUARDIAN')).toBe(ROUTES.guardianConsents);
  });

  it('rejette les redirections externes ou dangereuses', () => {
    expect(isSafeInternalPath('https://evil.example')).toBe(false);
    expect(isSafeInternalPath('//evil.example')).toBe(false);
    expect(isSafeInternalPath('/\\evil')).toBe(false);
    expect(isSafeInternalPath(ROUTES.login)).toBe(false);
    expect(isSafeInternalPath(ROUTES.register)).toBe(false);
    expect(isSafeInternalPath(ROUTES.home)).toBe(false);
    expect(isSafeInternalPath('/profil')).toBe(true);
  });

  it('respecte le paramètre ?from= uniquement si le rôle y a accès', () => {
    expect(canRoleAccessRoute('PLAYER', ROUTES.adminValidations)).toBe(false);
    expect(canRoleAccessRoute('ADMIN', ROUTES.adminValidations)).toBe(true);
    expect(canRoleAccessRoute('COACH', ROUTES.coachDashboard)).toBe(true);
    expect(canRoleAccessRoute('AGENT', ROUTES.clubDashboard)).toBe(false);

    expect(getPostLoginRedirect({ role: 'PLAYER' }, '/profil')).toBe('/profil');
    expect(getPostLoginRedirect({ role: 'PLAYER' }, ROUTES.adminValidations)).toBe(
      ROUTES.dashboard,
    );
    expect(getPostLoginRedirect({ role: 'CLUB' }, '//attacker.com')).toBe(ROUTES.clubDashboard);
    expect(getPostLoginRedirect({ role: 'COACH' }, ROUTES.coachDashboard)).toBe(
      ROUTES.coachDashboard,
    );
    expect(getPostLoginRedirect({ role: 'AGENT' }, null)).toBe(ROUTES.agentDashboard);
    expect(getPostLoginRedirect({ role: 'GUARDIAN' }, undefined)).toBe(ROUTES.guardianConsents);
  });
});
