import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { API_BASE, PLAYER_ENDPOINTS } from '@/api/contract';
import { server } from '@/api/mocks/server';
import { renderWithProviders } from '@/test/renderWithProviders';
import PlayersDirectoryPage from './PlayersDirectoryPage';

beforeAll(() => {
  server.listen();
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

describe('PlayersDirectoryPage', () => {
  it('affiche les joueurs depuis MSW et filtre par recherche', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PlayersDirectoryPage />);

    expect(await screen.findByText('Koné Traoré')).toBeInTheDocument();
    expect(screen.getByText('Moussa Diallo')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Rechercher un joueur par nom, club ou ville');
    await user.type(searchInput, 'Koudougou');

    await waitFor(() => {
      expect(screen.getByText('Moussa Diallo')).toBeInTheDocument();
      expect(screen.queryByText('Koné Traoré')).not.toBeInTheDocument();
    });
  });

  it("affiche l'état erreur avec bouton Réessayer si l'API échoue", async () => {
    server.use(
      http.get(`${API_BASE}${PLAYER_ENDPOINTS.list}`, () => {
        return HttpResponse.json(
          { status: 500, code: 'INTERNAL_ERROR', message: 'Erreur interne' },
          { status: 500 },
        );
      }),
    );

    renderWithProviders(<PlayersDirectoryPage />);
    expect(await screen.findByText('Une erreur est survenue')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
  });
});
