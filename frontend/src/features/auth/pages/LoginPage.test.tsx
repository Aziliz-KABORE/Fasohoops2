import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { server } from '@/api/mocks/server';
import { AppProviders } from '@/app/providers';
import { renderWithProviders } from '@/test/renderWithProviders';
import LoginPage from './LoginPage';

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  server.resetHandlers();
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

  it('n’expose jamais d’onglet Admin FEBBA sur la page publique de connexion', () => {
    renderWithProviders(
      <AppProviders>
        <LoginPage />
      </AppProviders>,
    );

    expect(screen.queryByRole('tab', { name: /Admin/i })).not.toBeInTheDocument();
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
