import { spawn } from 'node:child_process';
import { E2E_API_URL, E2E_WEB_URL } from '../env.js';

const mode = process.argv[2] === 'open' ? 'open' : 'run';

const runner = spawn(
  'start-server-and-test',
  [
    'start:api',
    `http-get://${new URL(E2E_API_URL).host}/api/health`,
    'start:web',
    `http-get://${new URL(E2E_WEB_URL).host}`,
    `cypress:${mode}`,
  ],
  { stdio: 'inherit', shell: true },
);

runner.on('exit', (code) => process.exit(code ?? 1));
