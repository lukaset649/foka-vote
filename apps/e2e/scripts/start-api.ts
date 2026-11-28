import { execFileSync } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { assertE2eDatabase, E2E_API_ENV, E2E_UPLOADS_DIR } from '../env.js';

const require = createRequire(import.meta.url);
const apiRoot = path.resolve(import.meta.dirname, '../../api');

assertE2eDatabase(E2E_API_ENV.DATABASE_URL);
Object.assign(process.env, E2E_API_ENV);

try {
  execFileSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'deploy'], {
    cwd: apiRoot,
    stdio: 'pipe',
  });
} catch (error) {
  const { stdout, stderr } = error as { stdout?: Buffer; stderr?: Buffer };
  const output = `${stdout?.toString() ?? ''}${stderr?.toString() ?? ''}`.trim();
  throw new Error(
    `Could not migrate the e2e database. Is it running? Start it with ` +
      `"docker compose up -d db" (e2e connects to localhost:5433 unless E2E_DATABASE_URL is set).\n\n${output}`,
  );
}

await rm(E2E_UPLOADS_DIR, { recursive: true, force: true });
await mkdir(E2E_UPLOADS_DIR, { recursive: true });

await import('../../api/src/index.js');
