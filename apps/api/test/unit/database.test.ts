import { describe, expect, it, vi } from 'vitest';
import type { PrismaClient } from '../../src/generated/prisma/client.js';
import { truncateAllTables } from '../database.js';

function fakeClient(queryRaw: ReturnType<typeof vi.fn>) {
  const executeRawUnsafe = vi.fn().mockResolvedValue(0);
  const client = { $queryRaw: queryRaw, $executeRawUnsafe: executeRawUnsafe };
  return { client: client as unknown as PrismaClient, executeRawUnsafe };
}

describe('truncateAllTables', () => {
  it('lists the tables once and reuses the statement', async () => {
    const queryRaw = vi.fn().mockResolvedValue([{ tablename: 'Contest' }]);
    const { client, executeRawUnsafe } = fakeClient(queryRaw);

    await truncateAllTables(client);
    await truncateAllTables(client);

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(executeRawUnsafe).toHaveBeenCalledTimes(2);
    expect(executeRawUnsafe).toHaveBeenCalledWith('TRUNCATE TABLE "public"."Contest" CASCADE');
  });

  it('lists the tables again after a failed attempt', async () => {
    const queryRaw = vi
      .fn()
      .mockRejectedValueOnce(new Error('connection reset'))
      .mockResolvedValue([{ tablename: 'Contest' }]);
    const { client, executeRawUnsafe } = fakeClient(queryRaw);

    await expect(truncateAllTables(client)).rejects.toThrow('connection reset');
    await truncateAllTables(client);

    expect(queryRaw).toHaveBeenCalledTimes(2);
    expect(executeRawUnsafe).toHaveBeenCalledTimes(1);
  });

  it('lists the tables again while the schema is still empty', async () => {
    const queryRaw = vi
      .fn()
      .mockResolvedValueOnce([])
      .mockResolvedValue([{ tablename: 'Contest' }]);
    const { client, executeRawUnsafe } = fakeClient(queryRaw);

    await truncateAllTables(client);
    expect(executeRawUnsafe).not.toHaveBeenCalled();

    await truncateAllTables(client);
    expect(queryRaw).toHaveBeenCalledTimes(2);
    expect(executeRawUnsafe).toHaveBeenCalledTimes(1);
  });
});
