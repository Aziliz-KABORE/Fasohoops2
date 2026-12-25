import { expect, test } from '@playwright/test';

test('@mock player directory is served by MSW', async ({ page }) => {
  const apiResponses: Array<{ url: string; fromServiceWorker: boolean }> = [];
  page.on('response', (response) => {
    if (new URL(response.url()).pathname.startsWith('/api/')) {
      apiResponses.push({
        url: response.url(),
        fromServiceWorker: response.fromServiceWorker(),
      });
    }
  });

  await page.goto('/joueurs');
  await expect(page.getByRole('heading', { name: 'Explorez les Talents' })).toBeVisible();
  await expect(page.getByText('Koné Traoré')).toBeVisible();

  const workerState = await page.evaluate(async () => {
    type Registration = { active: { scriptURL: string } | null };
    type WorkerContainer = {
      controller: { scriptURL: string } | null;
      getRegistrations: () => Promise<Registration[]>;
    };
    const serviceWorker = (navigator as Navigator & { serviceWorker: WorkerContainer })
      .serviceWorker;

    return {
      controller: serviceWorker.controller?.scriptURL ?? null,
      registrations: (await serviceWorker.getRegistrations()).map(
        (registration) => registration.active?.scriptURL ?? null,
      ),
    };
  });

  expect(workerState.controller).toContain('mockServiceWorker.js');
  expect(workerState.registrations).toContain(workerState.controller);
  expect(apiResponses.length).toBeGreaterThan(0);
  expect(apiResponses.filter((response) => !response.fromServiceWorker)).toEqual([]);
});

test('@mock public showcase, scouting detail and authenticated profile journey', async ({
  page,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  // 1. Home page
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Révélez les talents du/i })).toBeVisible();

  // 2. Public showcase routes
  await page.goto('/recrutement');
  await expect(page.getByRole('heading', { name: /Offres de recrutement/i })).toBeVisible();

  await page.goto('/evenements');
  await expect(
    page.getByRole('heading', { name: /Événements, Tournois & Détections/i }),
  ).toBeVisible();

  await page.goto('/statistiques');
  await expect(page.getByRole('heading', { name: /Statistiques nationales/i })).toBeVisible();

  await page.goto('/abonnements');
  await expect(page.getByRole('heading', { name: /Des formules adaptées/i })).toBeVisible();

  // 3. Player scouting detail + Shot Chart tab + minor privacy protection
  await page.goto('/joueurs/plr-2');
  await expect(page.getByRole('heading', { name: 'Moussa Diallo' })).toBeVisible();
  await expect(page.getByText(/Coordonnées protégées/i)).toBeVisible();
  await page.getByRole('tab', { name: 'Statistiques & Shot Chart' }).click();
  await expect(page.getByRole('img', { name: /Carte des tirs de Moussa Diallo/i })).toBeVisible();

  // 4. Login as demo player and verify dashboard + pro profile + messages
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Joueur (Amadou)' }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();

  await expect(page).toHaveURL(/\/tableau-de-bord/);
  await expect(page.getByRole('heading', { name: /Bonjour, Amadou Ouédraogo/i })).toBeVisible();

  await page.goto('/profil');
  await expect(page.getByRole('heading', { name: 'Amadou Ouédraogo' })).toBeVisible();
  await expect(page.getByText('Profil joueur privé')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Informations sportives' })).toBeVisible();
  await expect(page.getByText(/Visibilité : non visible/)).toBeVisible();

  await page.goto('/messages');
  await expect(page.getByRole('heading', { name: 'Messagerie Recrutement' })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('@mock role and status dashboards enforce routing and restrictions after login', async ({
  page,
}) => {
  test.setTimeout(60_000);

  // Club PENDING -> redirected to /club/tableau-de-bord with disabled publishing and blocked minors
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Club (ASFB)' }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();

  await expect(page).toHaveURL(/\/club\/tableau-de-bord/);
  await expect(page.getByRole('heading', { name: 'Espace Représentant Club' })).toBeVisible();
  await expect(page.getByText(/Compte Club en attente de validation FEBBA/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /Publication bloquée/i })).toBeDisabled();
  await expect(page.getByText(/Accès mineurs bloqué/i)).toBeVisible();
});
