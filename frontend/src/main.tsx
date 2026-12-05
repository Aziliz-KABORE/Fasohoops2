import '@total-typescript/ts-reset';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import './index.css';

async function prepareRuntime(): Promise<void> {
  if (import.meta.env.VITE_ENABLE_MOCKS === 'true' && import.meta.env.MODE !== 'production') {
    const { worker } = await import('@/api/mocks/browser');
    await worker.start();
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  void prepareRuntime().then(() => {
    createRoot(rootElement).render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}
