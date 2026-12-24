import 'server-only';

import { requireSession } from '@ta/auth/next';
import { db, portfolios } from '@ta/db';
import { desc, eq } from 'drizzle-orm';

export async function listMyPortfolios() {
  const { user } = await requireSession();

  return db
    .select({
      id: portfolios.id,
      name: portfolios.name,
    })
    .from(portfolios)
    .where(eq(portfolios.userId, user.id))
    .orderBy(desc(portfolios.createdAt), desc(portfolios.id));
}
