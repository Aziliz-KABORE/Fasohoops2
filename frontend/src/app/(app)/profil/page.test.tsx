import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  API_BASE,
  AUTH_ENDPOINTS,
  PLAYER_ENDPOINTS,
  type AuthUser,
  type PlayerOwnerProfile,
} from '@/api/contract';
import { server } from '@/api/mocks/server';
import * as providers from '@/app/providers';
import { renderWithProviders } from '@/test/renderWithProviders';
import ProfileRoute from './page';

const playerUser: AuthUser = {
  id: 'usr-player-1',
  email: 'amadou.ouedraogo@fasohoops.bf',
  fullName: 'Amadou Ouédraogo',
  role: 'PLAYER',
  validationStatus: 'NOT_APPLICABLE',
  emailVerified: true,
  mfaEnabled: false,
};

const baseProfile: PlayerOwnerProfile = {
  viewType: 'owner',
  id: 'usr-player-1',
  displayName: 'Amadou Ouédraogo',
  visibilityStatus: 'NOT_VISIBLE',
  accountValidationStatus: 'NOT_APPLICABLE',
  moderationStatus: 'PUBLISHED',
  visibilityBlockers: ['VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED'],
  emailVerified: true,
  rejectionReason: null,
  reviewRequestAllowed: false,
  contactVisible: false,
  visibilityRequested: false,
  position: 'POINT_GUARD',
  level: 'AVANCE',
  heightCm: 183,
  city: 'Ouagadougou',
  bio: '',
  goals: [],
};

function mockSession(user: AuthUser) {
  vi.spyOn(providers, 'useAuthSession').mockReturnValue({
    user,
    isLoadingSession: false,
    setSession: vi.fn(),
    clearSession: vi.fn(),
  });
}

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

describe('Profil joueur privé', () => {
  it('charge le profil privé et enregistre sans exposer la date de naissance', async () => {
    mockSession(playerUser);
    const user = userEvent.setup();
    let captured: Record<string, unknown> | undefined;

    server.use(
      http.put(`${API_BASE}${PLAYER_ENDPOINTS.me}`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        captured = body;
        return HttpResponse.json({
          ...baseProfile,
          position: (body['position'] as PlayerOwnerProfile['position'] | null) ?? null,
          level: (body['level'] as PlayerOwnerProfile['level'] | null) ?? null,
          heightCm: (body['heightCm'] as number | null) ?? null,
          city: (body['city'] as string | null) ?? null,
          bio: (body['bio'] as string | null) ?? null,
          visibilityRequested: Boolean(body['visibilityRequested']),
          goals: (body['goals'] as string[] | undefined) ?? [],
        });
      }),
    );

    renderWithProviders(<ProfileRoute />);

    expect(await screen.findByRole('heading', { name: 'Amadou Ouédraogo' })).toBeInTheDocument();
    expect(screen.getByText(/Visibilité : non visible/)).toBeInTheDocument();
    expect(
      screen.getByText(
        'Les conditions de visibilité ne sont pas encore établies par la réglementation FEBBA.',
      ),
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Poste'), 'SHOOTING_GUARD');
    await user.selectOptions(screen.getByLabelText('Niveau'), 'PRO');
    const heightInput = screen.getByLabelText('Taille (cm)');
    await user.clear(heightInput);
    await user.type(heightInput, '190');
    const cityInput = screen.getByLabelText('Ville');
    await user.clear(cityInput);
    await user.type(cityInput, 'Bobo-Dioulasso');
    fireEvent.change(screen.getByLabelText('Date de naissance (privée)'), {
      target: { value: '2005-03-14' },
    });
    await user.type(screen.getByLabelText('Présentation'), 'Ailier polyvalent.');
    await user.type(
      screen.getByLabelText('Objectifs (un par ligne, 5 maximum)'),
      'Progresser en tir{enter}Intégrer un club FEBBA',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Enregistrer mon profil' }));

    await waitFor(() => {
      expect(captured).toBeDefined();
    });
    expect(captured).toMatchObject({
      birthDate: '2005-03-14',
      position: 'SHOOTING_GUARD',
      level: 'PRO',
      heightCm: 190,
      city: 'Bobo-Dioulasso',
      bio: 'Ailier polyvalent.',
      visibilityRequested: true,
      goals: ['Progresser en tir', 'Intégrer un club FEBBA'],
    });
    expect(captured).not.toHaveProperty('age');
    expect(captured).not.toHaveProperty('ageCategory');
    expect(captured).not.toHaveProperty('contactVisible');
    expect(await screen.findByText('Profil enregistré.')).toBeInTheDocument();
  });

  it('passe en lecture seule pour un profil masqué et permet de demander un réexamen', async () => {
    mockSession(playerUser);
    const user = userEvent.setup();
    let reviewPayload: Record<string, unknown> | undefined;

    server.use(
      http.get(`${API_BASE}${PLAYER_ENDPOINTS.me}`, () =>
        HttpResponse.json({
          ...baseProfile,
          moderationStatus: 'HIDDEN',
          rejectionReason: 'Contenu non conforme.',
          reviewRequestAllowed: true,
        }),
      ),
      http.post(`${API_BASE}${PLAYER_ENDPOINTS.meReviewRequests}`, async ({ request }) => {
        reviewPayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ moderationStatus: 'APPEAL_REQUESTED' });
      }),
    );

    renderWithProviders(<ProfileRoute />);

    expect(await screen.findByText(/Modération : Masqué/)).toBeInTheDocument();
    expect(screen.getByText('Motif de la décision')).toBeInTheDocument();
    expect(screen.getByText('Contenu non conforme.')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Informations sportives' })).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: 'Enregistrer mon profil' }),
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText('Motif de votre appel'), 'Élément manquant à vérifier.');
    await user.click(screen.getByRole('button', { name: 'Demander un réexamen' }));

    await waitFor(() => {
      expect(reviewPayload).toEqual({ reason: 'Élément manquant à vérifier.' });
    });
    expect(await screen.findByText('Votre demande a été enregistrée.')).toBeInTheDocument();
  });

  it('renvoie un e-mail de vérification via la route réelle', async () => {
    mockSession(playerUser);
    const user = userEvent.setup();
    let resendPayload: Record<string, unknown> | undefined;

    server.use(
      http.get(`${API_BASE}${PLAYER_ENDPOINTS.me}`, () =>
        HttpResponse.json({
          ...baseProfile,
          emailVerified: false,
          visibilityBlockers: [
            'EMAIL_VERIFICATION_REQUIRED',
            'VISIBILITY_ELIGIBILITY_NOT_ESTABLISHED',
          ],
        }),
      ),
      http.post(`${API_BASE}${AUTH_ENDPOINTS.emailResend}`, async ({ request }) => {
        resendPayload = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          {
            message:
              'Si un compte non vérifié correspond à cette adresse, un nouvel e-mail a été envoyé.',
          },
          { status: 202 },
        );
      }),
    );

    renderWithProviders(<ProfileRoute />);

    const button = await screen.findByRole('button', {
      name: 'Renvoyer le lien de vérification',
    });
    await user.click(button);

    await waitFor(() => {
      expect(resendPayload).toEqual({ email: playerUser.email });
    });
    expect(
      await screen.findByText(
        'Si un compte non vérifié correspond à cette adresse, un nouvel e-mail a été envoyé.',
      ),
    ).toBeInTheDocument();
  });

  it('charge le studio profil universel pour les rôles non joueurs sans appeler /players/me', async () => {
    mockSession({ ...playerUser, role: 'CLUB', email: 'club@example.bf' });
    let profileCalled = false;
    server.use(
      http.get(`${API_BASE}${PLAYER_ENDPOINTS.me}`, () => {
        profileCalled = true;
        return HttpResponse.json(baseProfile);
      }),
    );

    renderWithProviders(<ProfileRoute />);

    expect(
      await screen.findByText(/Personnalisation du profil & coordonnées/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Exploits, Palmarès & Records/i)).toBeInTheDocument();
    expect(profileCalled).toBe(false);
  });
});
