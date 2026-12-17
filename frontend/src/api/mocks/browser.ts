import { setupWorker } from 'msw/browser';
import { authHandlers } from './handlers/auth.handlers';
import { playersHandlers } from './handlers/players.handlers';

export const worker = setupWorker(...authHandlers, ...playersHandlers);

let startPromise: ReturnType<typeof worker.start> | undefined;

export function startMockWorker() {
  startPromise ??= worker.start().catch((error: unknown) => {
    startPromise = undefined;
    throw error;
  });

  return startPromise;
}
