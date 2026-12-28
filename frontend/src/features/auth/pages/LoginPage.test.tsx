import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import * as nextNavigation from 'next/navigation';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { API_BASE, AUTH_ENDPOINTS } from '@/api/contract';
import { server } from '@/api/mocks/server';
import { AppProviders } from '@/app/providers';
import { renderWithProviders } from '@/test/renderWithProviders';
import LoginPage from './LoginPage';

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

describe('LoginPage', () => {
  it('valide le formulaire et affiche une erreur sur mauvais identifiants', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppProviders>
        <LoginPage />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText('Adresse e-mail'), 'inconnu@fasohoops.bf');
    await user.type(screen.getByLabelText('Mot de passe'), 'mauvais-mdp');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('ne demande aucun rôle sur la page de connexion (ni joueur/club, ni Admin)', () => {
    renderWithProviders(
      <AppProviders>
        <LoginPage />
      </AppProviders>,
    );

    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(screen.queryByText(/Choisissez votre espace de connexion/i)).not.toBeInTheDocument();
  });

  it('redirige directement vers le tableau de bord du rôle réel après connexion en 1 clic', async () => {
    const replaceMock = vi.fn();
    vi.spyOn(nextNavigation, 'useRouter').mockReturnValue({
      back: vi.fn(),
      forward: vi.fn(),
      prefetch: vi.fn(),
      push: vi.fn(),
      refresh: vi.fn(),
      replace: replaceMock,
    } as unknown as ReturnType<typeof nextNavigation.useRouter>);

    server.use(
      http.post(`${API_BASE}${AUTH_ENDPOINTS.login}`, () =>
        HttpResponse.json({
          accessToken: 'jwt-coach-token',
          user: {
            id: 'usr-coach-1',
            email: 'coach.sawadogo@fasohoops.bf',
            fullName: 'Coach Sawadogo',
            role: 'COACH',
            validationStatus: 'APPROVED',
            emailVerified: true,
            mfaEnabled: false,
          },
          mfaRequired: false,
          mfaEnrollmentRequired: false,
          mfaChallengeToken: null,
        }),
      ),
    );

    const user = userEvent.setup();
    renderWithProviders(
      <AppProviders>
        <LoginPage />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText('Adresse e-mail'), 'coach.sawadogo@fasohoops.bf');
    await user.type(screen.getByLabelText('Mot de passe'), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/coach/tableau-de-bord');
    });
  });

  it('affiche l’étape MFA quand le compte requiert la double authentification', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppProviders>
        <LoginPage />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText('Adresse e-mail'), 'admin@febba.bf');
    await user.type(screen.getByLabelText('Mot de passe'), 'correct-horse-battery');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByText('Vérification en deux étapes')).toBeInTheDocument();
    expect(screen.getByLabelText('Code TOTP ou code de secours')).toBeInTheDocument();
  });
});
