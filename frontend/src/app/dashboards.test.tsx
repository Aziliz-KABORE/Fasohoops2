import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { AccountValidationStatus, AuthUser, UserRole } from '@/api/contract';
import { server } from '@/api/mocks/server';
import * as providers from '@/app/providers';
import { renderWithProviders } from '@/test/renderWithProviders';
import AgentDashboardRoute from './(app)/agent/tableau-de-bord/page';
import AdminValidationsRoute from './(app)/admin/validations/page';
import ClubDashboardRoute from './(app)/club/tableau-de-bord/page';
import CoachDashboardRoute from './(app)/coach/tableau-de-bord/page';
import PlayerDashboardRoute from './(app)/tableau-de-bord/page';
import GuardianConsentsRoute from './(app)/tuteur/consentements/page';

function mockSession(role: UserRole, validationStatus: AccountValidationStatus) {
  const user: AuthUser = {
    id: `usr-${role.toLowerCase()}-${validationStatus.toLowerCase()}`,
    email: `${role.toLowerCase()}@fasohoops.bf`,
    fullName: `Compte ${role}`,
    role,
    validationStatus,
    rejectionReason:
      validationStatus === 'REJECTED' ? `Dossier ${role} incomplet pour test.` : null,
  };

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

describe('Role and status dashboards', () => {
  it('PLAYER PENDING désactive les actions et affiche la bannière en attente', () => {
    mockSession('PLAYER', 'PENDING');
    renderWithProviders(<PlayerDashboardRoute />);

    expect(screen.getByText(/Compte Joueur en attente de validation FEBBA/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Édition profil bloquée/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Réservation désactivée/i })).toBeDisabled();
  });

  it('PLAYER APPROVED donne accès complet au tableau de bord joueur', () => {
    mockSession('PLAYER', 'APPROVED');
    renderWithProviders(<PlayerDashboardRoute />);

    expect(screen.getByText(/Votre fiche joueur est visible/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mon profil pro/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Réserver ma place/i })).toBeEnabled();
  });

  it('PLAYER NOT_APPLICABLE donne également accès complet au tableau de bord joueur', () => {
    mockSession('PLAYER', 'NOT_APPLICABLE');
    renderWithProviders(<PlayerDashboardRoute />);

    expect(screen.getAllByText('Validation FEBBA non requise').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Mon profil pro/i })).toBeEnabled();
  });

  it('CLUB PENDING bloque la publication d’offres et les mineurs', () => {
    mockSession('CLUB', 'PENDING');
    renderWithProviders(<ClubDashboardRoute />);

    expect(screen.getByText(/Compte Club en attente de validation FEBBA/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Titre de l'offre/i)).toBeDisabled();
    expect(screen.getByRole('button', { name: /Publication bloquée/i })).toBeDisabled();
    expect(screen.getByText(/Accès mineurs bloqué/i)).toBeInTheDocument();
  });

  it('CLUB APPROVED autorise la publication d’offres et l’accès mineurs U18', () => {
    mockSession('CLUB', 'APPROVED');
    renderWithProviders(<ClubDashboardRoute />);

    expect(screen.getByLabelText(/Titre de l'offre/i)).toBeEnabled();
    expect(screen.getByRole('button', { name: /Publier l'offre de recrutement/i })).toBeEnabled();
    expect(screen.getByText(/Accès autorisé/i)).toBeInTheDocument();
  });

  it('CLUB REJECTED affiche lecture seule, motif du refus et demande de révision', async () => {
    const user = userEvent.setup();
    mockSession('CLUB', 'REJECTED');
    renderWithProviders(<ClubDashboardRoute />);

    expect(screen.getByText(/Compte Club refusé — Mode lecture seule/i)).toBeInTheDocument();
    expect(screen.getByText(/Dossier CLUB incomplet pour test\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Publication bloquée/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Demander une révision/i }));
    await user.type(
      screen.getByLabelText(/Précisions ou référence du document corrigé/i),
      'Récépissé FEBBA mis à jour',
    );
    await user.click(screen.getByRole('button', { name: /Envoyer la demande de révision/i }));

    expect(
      screen.getByText(/Demande de révision transmise à la commission FEBBA/i),
    ).toBeInTheDocument();
  });

  it('COACH PENDING désactive la planification et la publication', () => {
    mockSession('COACH', 'PENDING');
    renderWithProviders(<CoachDashboardRoute />);

    expect(screen.getByRole('heading', { name: /Espace Entraîneur/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Actions désactivées/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Publication bloquée/i })).toBeDisabled();
  });

  it('AGENT REJECTED affiche le motif et bloque les soumissions', () => {
    mockSession('AGENT', 'REJECTED');
    renderWithProviders(<AgentDashboardRoute />);

    expect(screen.getByRole('heading', { name: /Espace Agent/i })).toBeInTheDocument();
    expect(screen.getByText(/Dossier AGENT incomplet pour test\./i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Soumissions bloquées/i })).toBeDisabled();
  });

  it('ADMIN PENDING désactive les boutons d’homologation', async () => {
    mockSession('ADMIN', 'PENDING');
    renderWithProviders(<AdminValidationsRoute />);

    expect(
      screen.getByRole('heading', { name: /Homologations & Validations FEBBA/i }),
    ).toBeInTheDocument();
    const approveButtons = await screen.findAllByRole('button', { name: /Homologuer/i });
    for (const btn of approveButtons) {
      expect(btn).toBeDisabled();
    }
  });

  it('GUARDIAN n’est pas soumis à la validation FEBBA et gère les consentements mineurs directement', async () => {
    mockSession('GUARDIAN', 'PENDING');
    renderWithProviders(<GuardianConsentsRoute />);

    expect(screen.queryByText(/en attente de validation FEBBA/i)).not.toBeInTheDocument();
    expect(await screen.findByText(/Joueur #plr-2/i)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Révoquer/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Validation par lien d'invitation/i })).toBeEnabled();
  });
});
