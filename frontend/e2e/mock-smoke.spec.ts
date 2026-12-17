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
