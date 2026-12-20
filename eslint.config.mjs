import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'build/**', 'cache/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: {
      globals: {
        console: 'readonly',
      },
    },
  },
  {
    files: ['src/renderer/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    files: ['src/renderer/App.tsx', 'src/renderer/features/**/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'fs',
              message: 'Use the typed IPC bridge instead of Node fs in UI components.',
            },
            {
              name: 'node:fs',
              message: 'Use the typed IPC bridge instead of Node fs in UI components.',
            },
            {
              name: 'os',
              message: 'Use the typed IPC bridge instead of Node os in UI components.',
            },
            {
              name: 'node:os',
              message: 'Use the typed IPC bridge instead of Node os in UI components.',
            },
            {
              name: 'path',
              message: 'Use the typed IPC bridge instead of Node path in UI components.',
            },
            {
              name: 'node:path',
              message: 'Use the typed IPC bridge instead of Node path in UI components.',
            },
            {
              name: 'child_process',
              message: 'Use the typed IPC bridge instead of Node child_process in UI components.',
            },
          ],
        },
      ],
    },
  },
  eslintConfigPrettier,
);
