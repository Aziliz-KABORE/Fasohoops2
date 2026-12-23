import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as providers from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { RequireRole } from './RequireRole';

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));

beforeEach(() => replace.mockClear());
afterEach(() => vi.restoreAllMocks());

describe('RequireRole', () => {
  it('redirige vers /acces-refuse si le rôle est non autorisé', () => {
    vi.spyOn(providers, 'useAuthSession').mockReturnValue({
      user: {
        id: '1',
        email: 'player@fasohoops.bf',
        fullName: 'Joueur Test',
        role: 'PLAYER',
        validationStatus: 'NOT_APPLICABLE',
      },
      isLoadingSession: false,
      setSession: vi.fn(),
      clearSession: vi.fn(),
    });

    render(
      <RequireRole allowedRoles={['ADMIN']}>
        <div>Zone Admin</div>
      </RequireRole>,
    );

    expect(screen.queryByText('Zone Admin')).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith(ROUTES.forbidden);
  });

  it('affiche les enfants quand le rôle est autorisé', () => {
    vi.spyOn(providers, 'useAuthSession').mockReturnValue({
      user: {
        id: '2',
        email: 'admin@fasohoops.bf',
        fullName: 'Admin Test',
        role: 'ADMIN',
        validationStatus: 'NOT_APPLICABLE',
      },
      isLoadingSession: false,
      setSession: vi.fn(),
      clearSession: vi.fn(),
    });

    render(
      <RequireRole allowedRoles={['ADMIN']}>
        <div>Zone Admin</div>
      </RequireRole>,
    );

    expect(screen.getByText('Zone Admin')).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();
  });
});
