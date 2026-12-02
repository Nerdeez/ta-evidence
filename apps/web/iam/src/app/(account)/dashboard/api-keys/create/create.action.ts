'use server';

import { auth, requireSession } from '@ta/auth/next';
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';

import { listDashboardApiKeys } from '../list/server';
import { activeApiKeyLimitMessage, getMaxActiveApiKeys } from '../utils';
import {
  type CreateApiKeyValues,
  createApiKeySchema,
  expirationPresetToExpiresInSeconds,
} from './create.schema';

const CREATE_API_KEY_FALLBACK_ERROR = 'Unable to create this API key. Please try again.';

/** Errors are returned rather than thrown: Next.js redacts thrown server action messages in production. */
export type CreateApiKeyResult =
  | { ok: true; id: string; name: string; secret: string }
  | { ok: false; error: string };

/** Creates an API key for the signed-in user. */
export async function createApiKeyAction(values: CreateApiKeyValues): Promise<CreateApiKeyResult> {
  await requireSession();

  const parsed = createApiKeySchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: 'Invalid form data.' };
  }

  const maxActiveKeys = getMaxActiveApiKeys();
  const { active } = await listDashboardApiKeys();
  if (active.length >= maxActiveKeys) {
    return { ok: false, error: activeApiKeyLimitMessage(maxActiveKeys) };
  }

  const expiresIn = expirationPresetToExpiresInSeconds(parsed.data.expiration);

  try {
    const created = await auth.api.createApiKey({
      headers: await headers(),
      body: {
        name: parsed.data.name,
        ...(expiresIn !== undefined ? { expiresIn } : {}),
      },
    });

    const secret = created.key?.trim();
    if (!created.id || !secret) {
      return { ok: false, error: CREATE_API_KEY_FALLBACK_ERROR };
    }

    revalidatePath('/dashboard');
    return { ok: true, id: created.id, name: parsed.data.name, secret };
  } catch (error) {
    console.error('Create API key failed:', error);
    return { ok: false, error: CREATE_API_KEY_FALLBACK_ERROR };
  }
}
