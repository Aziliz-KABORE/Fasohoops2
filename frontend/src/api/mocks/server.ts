import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';
import { clubHandlers } from './handlers/club.handlers';
import { eventHandlers } from './handlers/events.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';
import { subscriptionHandlers } from './handlers/subscription.handlers';
import { paymentHandlers } from './handlers/payment.handlers';
import { platformHandlers } from './handlers/platform.handlers';

export const server = setupServer(
  ...authHandlers,
  ...playersHandlers,
  ...clubHandlers,
  ...eventHandlers,
  ...notificationHandlers,
  ...subscriptionHandlers,
  ...paymentHandlers,
  ...platformHandlers,
);
