'use server';

import { requireSession } from '@ta/auth/next';
import { db, portfolios } from '@ta/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const portfolioName = z.string().trim().min(1).max(100);

type CreatePortfolioState = { error: string; name: string } | null;

export async function createPortfolioAction(
  _previous: CreatePortfolioState,
  formData: FormData,
): Promise<CreatePortfolioState> {
  const { user } = await requireSession();
  const parsed = portfolioName.safeParse(formData.get('name'));
  if (!parsed.success) {
    return { error: 'Enter a portfolio name between 1 and 100 characters.', name: '' };
  }

  const name = parsed.data;
  let id: string;
  try {
    const [created] = await db
      .insert(portfolios)
      .values({ name, userId: user.id })
      .returning({ id: portfolios.id });
    if (!created) {
      throw new Error('Portfolio insert did not return an ID');
    }
    id = created.id;
  } catch (error) {
    console.error('Create portfolio failed:', error);
    return { error: 'Could not create your portfolio. Please try again.', name };
  }

  revalidatePath('/');
  redirect(`/${id}?created=1`);
}
