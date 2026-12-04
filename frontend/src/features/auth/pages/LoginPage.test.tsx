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
});
