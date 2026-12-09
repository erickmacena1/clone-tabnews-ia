import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Sobe o servidor de produção antes dos testes e o encerra no final.
    globalSetup: ['./tests/global-setup.ts'],
  },
});
