import { setupWorker } from 'msw/browser';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';
import { clubHandlers } from './handlers/club.handlers';
import { eventHandlers } from './handlers/events.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';
import { subscriptionHandlers } from './handlers/subscription.handlers';
import { paymentHandlers } from './handlers/payment.handlers';
import { platformHandlers } from './handlers/platform.handlers';

export const worker = setupWorker(
  ...authHandlers,
  ...playersHandlers,
  ...clubHandlers,
  ...eventHandlers,
  ...notificationHandlers,
  ...subscriptionHandlers,
  ...paymentHandlers,
  ...platformHandlers,
);

let startPromise: ReturnType<typeof worker.start> | undefined;

export function startMockWorker() {
  startPromise ??= worker.start().catch((error: unknown) => {
    startPromise = undefined;
    throw error;
  });

  return startPromise;
}
