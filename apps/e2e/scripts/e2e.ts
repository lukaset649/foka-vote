import { spawn } from 'node:child_process';
import { E2E_API_URL, E2E_WEB_URL } from '../env.js';

const mode = process.argv[2] === 'open' ? 'open' : 'run';

const command = [
  'start-server-and-test',
  'start:api',
  `http-get://${new URL(E2E_API_URL).host}/api/health`,
  'start:web',
  `http-get://${new URL(E2E_WEB_URL).host}`,
  `cypress:${mode}`,
].join(' ');

const runner = spawn(command, { stdio: 'inherit', shell: true });

runner.on('error', (error) => {
  console.error(`Could not start "${command}":`, error);
  process.exit(1);
});
runner.on('exit', (code) => process.exit(code ?? 1));
