import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    // Components behave as if the API exists; tests for the no-API path stub it to ''.
    env: { NEXT_PUBLIC_API_URL: 'https://api.test' },
    include: ['tests/**/*.test.{ts,tsx}'],
  },
});
