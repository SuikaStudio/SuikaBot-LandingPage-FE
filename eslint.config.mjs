import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['apps-script/**/*.js'],
    languageOptions: { sourceType: 'script' },
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
  globalIgnores(['out/**', '.next/**', '.superpowers/**', 'assets-source/**', 'node_modules/**', 'next-env.d.ts']),
]);
