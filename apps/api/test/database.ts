import type { PrismaClient } from '../src/generated/prisma/client.js';

const truncateStatements = new WeakMap<PrismaClient, Promise<string | null>>();

async function buildTruncateStatement(prisma: PrismaClient): Promise<string | null> {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'
  `;
  if (tables.length === 0) {
    return null;
  }
  const list = tables.map(({ tablename }) => `"public"."${tablename}"`).join(', ');
  return `TRUNCATE TABLE ${list} CASCADE`;
}

export async function truncateAllTables(prisma: PrismaClient): Promise<void> {
  let statement = truncateStatements.get(prisma);
  if (!statement) {
    statement = buildTruncateStatement(prisma);
    truncateStatements.set(prisma, statement);
    void statement.catch(() => truncateStatements.delete(prisma));
  }
  const sql = await statement;
  if (sql === null) {
    truncateStatements.delete(prisma);
    return;
  }
  await prisma.$executeRawUnsafe(sql);
}
