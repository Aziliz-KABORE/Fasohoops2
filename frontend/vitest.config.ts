import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['node_modules', 'dist', 'dist-e2e', 'e2e'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'src/api/http/**/*.{ts,tsx}',
        'src/shared/lib/**/*.{ts,tsx}',
        'src/features/*/schemas/**/*.{ts,tsx}',
        'src/app/guards/**/*.{ts,tsx}',
        'src/features/payments/hooks/**/*.{ts,tsx}',
      ],
      exclude: ['**/*.test.{ts,tsx}', 'src/test/**', 'src/api/mocks/**'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
