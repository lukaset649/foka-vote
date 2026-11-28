import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../src/lib/prisma.js';
import { truncateAllTables } from './database.js';
import { assertTestDatabase } from './env.js';

assertTestDatabase(process.env.DATABASE_URL);

beforeEach(async () => {
  await truncateAllTables(prisma);
});

afterAll(async () => {
  await prisma.$disconnect();
});
