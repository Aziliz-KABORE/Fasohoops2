import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';
import { clubHandlers } from './handlers/club.handlers';
import { eventHandlers } from './handlers/events.handlers';
import { notificationHandlers } from './handlers/notifications.handlers';

export const server = setupServer(
  ...authHandlers,
  ...playersHandlers,
  ...clubHandlers,
  ...eventHandlers,
  ...notificationHandlers,
);
