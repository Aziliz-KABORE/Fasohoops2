import { expect, test } from '@playwright/test';

test('@mock player directory is served by MSW', async ({ page }) => {
  await page.goto('/joueurs');
  await expect(page.getByRole('heading', { name: 'Explorez les Talents' })).toBeVisible();
  await expect(page.getByText('Koné Traoré')).toBeVisible();
});
