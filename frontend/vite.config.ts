import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, loadEnv, type Plugin } from 'vite';

/**
 * Supprime public/mockServiceWorker.js du répertoire dist/ uniquement en mode production
 * afin de garantir que MSW ne soit jamais livré en production tout en le gardant en mode e2e.
 */
function stripMswFromDist(mode: string): Plugin {
  return {
    name: 'strip-msw-from-dist',
    apply: 'build',
    closeBundle() {
      if (mode !== 'production') {
        return;
      }
      const mswFile = path.resolve(import.meta.dirname, 'dist', 'mockServiceWorker.js');
      if (fs.existsSync(mswFile)) {
        fs.unlinkSync(mswFile);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:8080';
  const apiProxy = {
    '/api': {
      target: apiProxyTarget,
      changeOrigin: true,
    },
  };
  const outDir = mode === 'e2e' ? 'dist-e2e' : 'dist';

  return {
    plugins: [
      react(),
      stripMswFromDist(mode),
      visualizer({
        filename: 'reports/bundle-stats.html',
        gzipSize: true,
        open: false,
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      proxy: apiProxy,
    },
    preview: {
      port: 4173,
      strictPort: true,
      proxy: apiProxy,
    },
    build: {
      outDir,
      sourcemap: false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom|react-router)[\\/]/,
              },
              {
                name: 'data-vendor',
                test: /[\\/]node_modules[\\/](@tanstack[\\/]react-query|axios)[\\/]/,
              },
              {
                name: 'ui-vendor',
                test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
              },
              {
                name: 'vendor',
                test: /[\\/]node_modules[\\/]/,
              },
            ],
          },
        },
      },
    },
  };
});
