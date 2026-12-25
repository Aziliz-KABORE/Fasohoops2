import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { server } from '@/api/mocks/server';
import { AppProviders } from '@/app/providers';
import { renderWithProviders } from '@/test/renderWithProviders';
import RegisterPage from './RegisterPage';

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

describe('RegisterPage', () => {
  it('adapts Step 2 fields per role and advances cleanly from Step 2 to Step 3', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppProviders>
        <RegisterPage />
      </AppProviders>,
    );

    // Step 1 -> select CLUB
    await user.click(screen.getByRole('radio', { name: /^Club/i }));
    await user.click(screen.getByRole('button', { name: /Continuer/i }));

    // Step 2 shows club-specific fields and advances cleanly with valid inputs
    expect(await screen.findByText(/Fiche d’identification du club/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nom officiel du club/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/N° d’affiliation FEBBA/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nom officiel du club/i), 'AS Douanes');
    await user.type(screen.getByLabelText(/Adresse e-mail/i), 'asdouanes@club.bf');
    await user.type(screen.getByLabelText(/^Ville$/i), 'Ouagadougou');

    await user.click(screen.getByRole('button', { name: /Continuer/i }));

    expect(await screen.findByText(/Sécurisez votre compte/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Créer mon compte/i })).toBeInTheDocument();
  });

  it('displays Step 2 validation error on invalid email without crashing', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AppProviders>
        <RegisterPage />
      </AppProviders>,
    );

    await user.click(screen.getByRole('button', { name: /Continuer/i }));
    expect(await screen.findByText(/Profil sportif du joueur/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nom complet du joueur/i), 'Coulibaly');
    await user.type(screen.getByLabelText(/Adresse e-mail/i), 'invalide');
    await user.type(screen.getByLabelText(/^Ville$/i), 'Ouagadougou');
    await user.click(screen.getByRole('button', { name: /Continuer/i }));

    expect(await screen.findByText(/Format d’adresse e-mail invalide/i)).toBeInTheDocument();
  });
});
