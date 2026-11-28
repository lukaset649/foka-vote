import { prisma } from '../../../api/src/lib/prisma.js';
import { truncateAllTables } from '../../../api/test/database.js';
import {
  createAlbum,
  createAlbumSubmission,
  createContest,
  createPendingUpload,
  createSubmission,
  createTopic,
  createVoteCard,
} from '../../../api/test/factories.js';

const factories = {
  createAlbum,
  createAlbumSubmission,
  createContest,
  createPendingUpload,
  createSubmission,
  createTopic,
  createVoteCard,
};

export type Factories = typeof factories;
export type FactoryName = keyof Factories;

export interface SeedRequest {
  factory: FactoryName;
  args: unknown[];
}

export async function resetDatabase(): Promise<null> {
  await truncateAllTables(prisma);
  return null;
}

// Prisma returns lazy thenables that Cypress' task runner cannot adopt, so they are awaited here.
export async function seed({ factory, args }: SeedRequest): Promise<unknown> {
  const create = factories[factory] as (...input: unknown[]) => Promise<unknown>;
  return await create(...args);
}
