import { defineConfig } from 'vitest/config';

const withDatabase = {
  globalSetup: './test/database/start-postgres.ts',
  setupFiles: './test/database/create-database.ts',
  hookTimeout: 30_000,
};

export default defineConfig({
  test: {
    globals: true,
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/tests/unit/**/*.test.ts'] } },
      { extends: true, test: { name: 'integration', include: ['src/**/tests/integration/**/*.int.test.ts'], ...withDatabase } },
      { extends: true, test: { name: 'e2e', include: ['src/**/tests/e2e/**/*.e2e.test.ts'], ...withDatabase } },
    ],
  },
});