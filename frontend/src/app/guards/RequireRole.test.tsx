import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import * as providers from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { RequireRole } from './RequireRole';

describe('RequireRole', () => {
  it('redirige vers /acces-refuse si le rôle est non autorisé', () => {
    vi.spyOn(providers, 'useAuthSession').mockReturnValue({
      user: {
        id: '1',
        email: 'player@fasohoops.bf',
        fullName: 'Joueur Test',
        role: 'PLAYER',
        validationStatus: 'APPROVED',
      },
      isLoadingSession: false,
      setSession: vi.fn(),
      clearSession: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/admin/validations']}>
        <Routes>
          <Route element={<RequireRole allowedRoles={['ADMIN']} />}>
            <Route path="/admin/validations" element={<div>Zone Admin</div>} />
          </Route>
          <Route path={ROUTES.forbidden} element={<div>Accès refusé</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Accès refusé')).toBeInTheDocument();
  });
});
