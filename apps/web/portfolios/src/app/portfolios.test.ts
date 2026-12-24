import { portfolios, user } from '@ta/db';
import { usePgLiteTestDb } from '@ta/db/testing';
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

  it('creates a portfolio owned by the signed-in user', async () => {
    const form = new FormData();
    form.set('name', '  Retirement  ');
    form.set('userId', 'other');
    expect(await createPortfolioAction(null, form)).toBeNull();

    const [created] = await testDb.db.select().from(portfolios);
    expect(created).toMatchObject({ name: 'Retirement', userId: 'me' });
  });

  it('lists only portfolios owned by the signed-in user', async () => {
    const rows = await testDb.db
      .insert(portfolios)
      .values([
        { name: 'Mine', userId: 'me' },
        { name: 'Theirs', userId: 'other' },
      ])
      .returning();
    const mine = rows.find((row) => row.name === 'Mine');
    if (!mine) throw new Error('Missing owned portfolio');
    expect(await listMyPortfolios()).toEqual([{ id: mine.id, name: 'Mine' }]);
  });

  it('rejects missing, blank and overlong names before writing', async () => {
    const form = new FormData();
    for (const name of [null, '   ', 'a'.repeat(101)]) {
      if (name !== null) form.set('name', name);
      expect(await createPortfolioAction(null, form)).toMatchObject({ error: expect.any(String) });
    }
    expect(await testDb.db.select().from(portfolios)).toEqual([]);
  });
});
