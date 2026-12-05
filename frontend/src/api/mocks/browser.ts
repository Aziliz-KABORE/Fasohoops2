import { setupWorker } from 'msw/browser';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';

export const worker = setupWorker(...authHandlers, ...playersHandlers);
