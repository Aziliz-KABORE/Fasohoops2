import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('@real inscription et reprise de session via le backend réel', async ({ page }) => {
  const email = `e2e-${randomUUID()}@fasohoops.test`;

  await page.goto('/inscription');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByLabel('Nom complet ou nom du club').fill('Compte E2E Fasohoops');
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Ville').fill('Ouagadougou');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByLabel(/Mot de passe/).fill('E2E-Secure-Password-2026');

  const registration = page.waitForResponse((response) =>
    response.url().endsWith('/api/v1/auth/register'),
  );
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  expect((await registration).status()).toBe(201);
  await expect(page).toHaveURL(/\/tableau-de-bord$/);
  await expect(page.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();

  const refresh = page.waitForResponse((response) =>
    response.url().endsWith('/api/v1/auth/refresh'),
  );
  await page.reload();
  await expect(page).toHaveURL(/\/tableau-de-bord$/);
  expect((await refresh).status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Tableau de bord' })).toBeVisible();
});
