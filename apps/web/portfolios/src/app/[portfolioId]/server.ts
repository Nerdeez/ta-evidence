import 'server-only';

import { requireSession } from '@ta/auth/next';
import { db, portfolios } from '@ta/db';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';

const portfolioIdSchema = z.uuid();

export async function getPortfolioForUser(portfolioId: string) {
  const { user } = await requireSession();
  const id = portfolioIdSchema.safeParse(portfolioId);
  if (!id.success) {
    return null;
  }

  const [portfolio] = await db
    .select({ id: portfolios.id, name: portfolios.name })
    .from(portfolios)
    .where(and(eq(portfolios.id, id.data), eq(portfolios.userId, user.id)))
    .limit(1);

  return portfolio ?? null;
}
