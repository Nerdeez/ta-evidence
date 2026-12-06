import 'server-only';

import { db, user } from '@ta/db';
import { eq } from 'drizzle-orm';

import { type AdminUserRow, toAdminUserRow } from '../row';

export async function loadAdminUserById(userId: string): Promise<AdminUserRow | null> {
  const [row] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
  if (!row) {
    return null;
  }
  return toAdminUserRow(row);
}
