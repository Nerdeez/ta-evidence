import 'server-only';

import { requireSession } from '@ta/auth/next';
import { db, portfolioMembers, portfolios } from '@ta/db';
import { desc, eq } from 'drizzle-orm';

export async function listMyPortfolios() {
  const { user } = await requireSession();

  return db
    .select({
      id: portfolios.id,
      name: portfolios.name,
      visibility: portfolios.visibility,
      role: portfolioMembers.role,
    })
    .from(portfolioMembers)
    .innerJoin(portfolios, eq(portfolioMembers.portfolioId, portfolios.id))
    .where(eq(portfolioMembers.userId, user.id))
    .orderBy(desc(portfolios.createdAt), desc(portfolios.id));
}
