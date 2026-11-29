import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { E2E_API_URL, E2E_HOST, E2E_WEB_PORT } from '../env.js';

const webRoot = path.resolve(import.meta.dirname, '../../web');
const viteEntry = createRequire(path.join(webRoot, 'package.json')).resolve('vite');
const { createServer } = (await import(pathToFileURL(viteEntry).href)) as typeof import('vite');

process.env.VITE_API_URL = E2E_API_URL;

const server = await createServer({
  root: webRoot,
  server: { host: E2E_HOST, port: E2E_WEB_PORT, strictPort: true },
});
await server.listen();
server.printUrls();
