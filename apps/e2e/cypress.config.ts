import { defineConfig } from 'cypress';
import {
  assertE2eDatabase,
  E2E_ADMIN_PASSWORD,
  E2E_API_ENV,
  E2E_API_URL,
  E2E_WEB_URL,
} from './env.js';

export default defineConfig({
  e2e: {
    baseUrl: E2E_WEB_URL,
    specPattern: 'cypress/e2e/**/*.cy.ts',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    expose: { apiUrl: E2E_API_URL, adminPassword: E2E_ADMIN_PASSWORD },
    async setupNodeEvents(on) {
      assertE2eDatabase(E2E_API_ENV.DATABASE_URL);
      Object.assign(process.env, E2E_API_ENV);
      const { resetDatabase, seed } = await import('./cypress/tasks/database.js');
      on('task', { 'db:reset': resetDatabase, 'db:seed': seed });
    },
  },
});
