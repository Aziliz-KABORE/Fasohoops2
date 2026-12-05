import { setupServer } from 'msw/node';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';

export const server = setupServer(...authHandlers, ...playersHandlers);
