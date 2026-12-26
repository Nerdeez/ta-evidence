import { portfolioMembers, portfolios, user } from '@ta/db';
import { usePgLiteTestDb } from '@ta/db/testing';
import { sql } from 'drizzle-orm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createPortfolioAction } from './create/create.action';
import { listMyPortfolios } from './server';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@ta/auth/next', () => ({
  requireSession: async () => ({ user: { id: 'me' } }),
}));

describe('portfolios', () => {
  const testDb = usePgLiteTestDb();

  beforeEach(async () => {
    await testDb.db.insert(user).values([
      { id: 'me', name: 'Me', email: 'me@example.com' },
      { id: 'other', name: 'Other', email: 'other@example.com' },
    ]);
  });

  it('creates a private portfolio with the signed-in user as its only admin', async () => {
    const form = new FormData();
    form.set('name', '  Retirement  ');
    form.set('ownerUserId', 'other');
    form.set('visibility', 'public');
    expect(await createPortfolioAction(null, form)).toBeNull();

    const [created] = await testDb.db.select().from(portfolios);
    expect(created).toMatchObject({ name: 'Retirement', ownerUserId: 'me', visibility: 'private' });
    if (!created) throw new Error('Missing portfolio');
    expect(await testDb.db.select().from(portfolioMembers)).toEqual([
      { portfolioId: created.id, userId: 'me', role: 'admin' },
    ]);
    await expect(
      testDb.db.insert(portfolioMembers).values({
        portfolioId: created.id,
        userId: 'other',
        role: 'admin',
      }),
    ).rejects.toMatchObject({ cause: { code: '23505' } });
  });

  it('lists shared portfolios and excludes non-memberships regardless of visibility', async () => {
    const rows = await testDb.db
      .insert(portfolios)
      .values([
        { name: 'Shared', ownerUserId: 'other' },
        { name: 'Private', ownerUserId: 'other' },
        { name: 'Public', ownerUserId: 'other', visibility: 'public' },
      ])
      .returning();
    const shared = rows.find((row) => row.name === 'Shared');
    if (!shared) throw new Error('Missing shared portfolio');
    await testDb.db
      .insert(portfolioMembers)
      .values([
        ...rows.map(({ id }) => ({ portfolioId: id, userId: 'other', role: 'admin' as const })),
        { portfolioId: shared.id, userId: 'me', role: 'viewer' },
      ]);
    expect(await listMyPortfolios()).toEqual([
      { id: shared.id, name: 'Shared', visibility: 'private', role: 'viewer' },
    ]);
  });

  it('rejects missing, blank and overlong names before writing', async () => {
    const form = new FormData();
    for (const name of [null, '   ', 'a'.repeat(101)]) {
      if (name !== null) form.set('name', name);
      expect(await createPortfolioAction(null, form)).toMatchObject({ error: expect.any(String) });
    }
    expect(await testDb.db.select().from(portfolios)).toEqual([]);
  });

  it('rolls back the portfolio if membership creation fails', async () => {
    await testDb.db.execute(sql`ALTER TABLE portfolio_member ADD CHECK (role <> 'admin')`);
    const form = new FormData();
    form.set('name', 'Retirement');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(await createPortfolioAction(null, form)).toMatchObject({ error: expect.any(String) });
      expect(await testDb.db.select().from(portfolios)).toEqual([]);
    } finally {
      log.mockRestore();
    }
  });
});
