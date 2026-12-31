import { randomUUID } from 'node:crypto';
import { portfolios, user } from '@ta/db';
import { usePgLiteTestDb } from '@ta/db/testing';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getPortfolioForUser } from './[portfolioId]/server';
import { createPortfolioAction } from './create/create.action';
import { listMyPortfolios } from './server';

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('@ta/auth/next', () => ({
  requireSession: async () => ({ user: { id: 'me' } }),
}));

describe('portfolios', () => {
  const testDb = usePgLiteTestDb();

  beforeEach(async () => {
    vi.clearAllMocks();
    await testDb.db.insert(user).values([
      { id: 'me', name: 'Me', email: 'me@example.com' },
      { id: 'other', name: 'Other', email: 'other@example.com' },
    ]);
  });

  it('creates a portfolio for the signed-in user and redirects to it', async () => {
    const redirectSignal = new Error('test redirect');
    vi.mocked(redirect).mockImplementationOnce(() => {
      throw redirectSignal;
    });

    const form = new FormData();
    form.set('name', '  Retirement  ');
    form.set('userId', 'other');
    await expect(createPortfolioAction(null, form)).rejects.toBe(redirectSignal);

    const [created] = await testDb.db.select().from(portfolios);
    if (!created) throw new Error('Missing created portfolio');
    expect(created).toMatchObject({ name: 'Retirement', userId: 'me' });
    expect(revalidatePath).toHaveBeenCalledWith('/');
    expect(redirect).toHaveBeenCalledWith(`/${created.id}?created=1`);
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

  it('only loads detail for an existing portfolio owned by the signed-in user', async () => {
    const mine = randomUUID();
    const theirs = randomUUID();
    await testDb.db.insert(portfolios).values([
      { id: mine, name: 'Mine', userId: 'me' },
      { id: theirs, name: 'Theirs', userId: 'other' },
    ]);

    await expect(getPortfolioForUser(mine)).resolves.toEqual({ id: mine, name: 'Mine' });
    await expect(getPortfolioForUser(theirs)).resolves.toBeNull();
    await expect(getPortfolioForUser(randomUUID())).resolves.toBeNull();
    await expect(getPortfolioForUser('not-a-uuid')).resolves.toBeNull();
  });

  it('rejects missing, blank and overlong names before writing', async () => {
    const form = new FormData();
    for (const name of [null, '   ', 'a'.repeat(101)]) {
      if (name !== null) form.set('name', name);
      expect(await createPortfolioAction(null, form)).toMatchObject({ error: expect.any(String) });
    }
    expect(await testDb.db.select().from(portfolios)).toEqual([]);
    expect(redirect).not.toHaveBeenCalled();
  });
});
