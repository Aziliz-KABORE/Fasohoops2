'use client';

import { useEffect } from 'react';

interface MockWorkerRuntimeProps {
  onReady: () => void;
  onError: (error: unknown) => void;
}

export default function MockWorkerRuntime({ onReady, onError }: MockWorkerRuntimeProps) {
  useEffect(() => {
    let active = true;

    const start = async () => {
      try {
        if (
          process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' &&
          process.env.NODE_ENV !== 'production'
        ) {
          const { startMockWorker } = await import('./browser');
          await startMockWorker();
        }
        if (active) onReady();
      } catch (error: unknown) {
        if (active) onError(error);
      }
    };

    void start();
    return () => {
      active = false;
    };
  }, [onError, onReady]);

  return null;
}
