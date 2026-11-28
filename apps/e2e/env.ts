import os from 'node:os';
import path from 'node:path';
import { hashPassword } from '../api/src/lib/password.js';

export const E2E_API_PORT = 3100;
export const E2E_WEB_PORT = 5174;
export const E2E_HOST = '127.0.0.1';
export const E2E_API_URL = `http://${E2E_HOST}:${E2E_API_PORT}`;
export const E2E_WEB_URL = `http://${E2E_HOST}:${E2E_WEB_PORT}`;

export const E2E_ADMIN_PASSWORD = 'e2e-admin-password';

export const E2E_UPLOADS_DIR = path.join(os.tmpdir(), 'foka-vote-e2e', 'uploads');

export const E2E_DATABASE_URL =
  process.env.E2E_DATABASE_URL ??
  'postgresql://foka:foka@localhost:5433/foka_vote_e2e?schema=public';

export const E2E_API_ENV = {
  NODE_ENV: 'test',
  LOG_LEVEL: 'error',
  HOST: E2E_HOST,
  PORT: String(E2E_API_PORT),
  WEB_ORIGIN: E2E_WEB_URL,
  DATABASE_URL: E2E_DATABASE_URL,
  ADMIN_PASSWORD_HASH: hashPassword(E2E_ADMIN_PASSWORD),
  COOKIE_SECRET: 'e2e-cookie-secret-that-is-at-least-32-characters-long',
  UPLOADS_DIR: E2E_UPLOADS_DIR,
};

export function assertE2eDatabase(databaseUrl: string): void {
  const name = new URL(databaseUrl).pathname.slice(1);
  if (!name.endsWith('_e2e')) {
    throw new Error(
      `Refusing to run e2e tests against database "${name}": its name must end with "_e2e".`,
    );
  }
}
