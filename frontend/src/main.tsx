import '@total-typescript/ts-reset';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

export function App() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light px-4 dark:bg-surface-dark">
      <div className="rounded-card border border-slate-200 bg-surface-cardLight p-8 text-center shadow-card dark:border-slate-700 dark:bg-surface-cardDark">
        <h1 className="font-serif text-4xl text-brand-navy dark:text-white">FasoHoops</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Plateforme nationale de détection et de recrutement du basketball burkinabè.
        </p>
      </div>
    </main>
  );
}

function prepareRuntime(): Promise<void> {
  if (import.meta.env.VITE_ENABLE_MOCKS === 'true' && import.meta.env.MODE !== 'production') {
    // Le démarrage dynamique de MSW (src/api/mocks/browser.ts) sera branché à l'Étape 3.
  }
  return Promise.resolve();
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
