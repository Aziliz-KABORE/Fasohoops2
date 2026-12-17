import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const FEATURES = [
  'home',
  'auth',
  'players',
  'clubs',
  'coaches',
  'agents',
  'guardian',
  'payments',
  'messages',
  'applications',
  'events',
  'stats',
  'notifications',
  'admin',
];

const featureIsolationConfigs = FEATURES.map((currentFeature) => {
  const forbiddenPatterns = FEATURES.filter((f) => f !== currentFeature).flatMap((other) => [
    `@/features/${other}`,
    `@/features/${other}/**`,
    `../${other}`,
    `../${other}/**`,
  ]);

  return {
    files: [`src/features/${currentFeature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: forbiddenPatterns,
              message:
                'Une feature ne doit pas importer une autre feature. Partagez uniquement via @/shared ou @/api.',
            },
          ],
        },
      ],
    },
  };
});

export default tseslint.config(
  {
    ignores: [
      'dist',
      '.next',
      'dist-e2e',
      'dist-e2e-mock',
      'coverage',
      'reports',
      'playwright-report',
      'public/mockServiceWorker.js',
      'src/api/mocks/mockServiceWorker.js',
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        project: ['./tsconfig.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    },
  },
  ...featureIsolationConfigs,
);
