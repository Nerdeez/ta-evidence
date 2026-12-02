/**
 * E2e tests for the inline create API key form (active key limit).
 */

import { expect, type Page, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';
import { apikey, db } from '@ta/db';
import { eq } from 'drizzle-orm';

import { activeApiKeyLimitMessage, getMaxActiveApiKeys } from '../utils';

async function createKeyViaForm(
  page: Page,
  name: string,
  options?: { expectedNameRowCount?: number },
) {
  const expectedCount = options?.expectedNameRowCount ?? 1;
  await page.locator('#api-key-create-name').fill(name);
  await page.getByRole('button', { name: 'Create key' }).click();
  await expect(page.getByRole('button', { name: `View details for ${name}` })).toHaveCount(
    expectedCount,
    { timeout: 15_000 },
  );
}

test.describe('create API key form', () => {
  test.describe.configure({ mode: 'serial' });

  const testUser = beforeEachSignIn();

  const maxActiveKeys = getMaxActiveApiKeys();
  const limitMessage = activeApiKeyLimitMessage(maxActiveKeys);

  test.beforeEach(async () => {
    const { id: userId } = await testUser;
    await db.delete(apikey).where(eq(apikey.referenceId, userId));
  });

  test('disables the form at the active key limit and re-enables after a delete', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    const createButton = page.getByRole('button', { name: 'Create key' });
    const limitWarning = page.getByText(limitMessage);

    for (let index = 1; index <= maxActiveKeys; index += 1) {
      await createKeyViaForm(page, `E2E key ${index}`);
    }

    for (let index = 1; index <= maxActiveKeys; index += 1) {
      await expect(
        page.getByRole('button', { name: `View details for E2E key ${index}` }),
      ).toBeVisible();
    }

    await expect(createButton).toBeDisabled();
    await expect(limitWarning).toBeVisible();

    await page.getByRole('button', { name: 'Delete E2E key 1' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText('API key deleted')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'View details for E2E key 1' }),
    ).not.toBeVisible();

    await expect(createButton).toBeEnabled();
    await expect(limitWarning).not.toBeVisible();

    await page.locator('#api-key-create-name').fill('Replacement key');
    await expect(createButton).toBeEnabled();
  });

  test('allows multiple active keys with the same display name', async ({ page }) => {
    const duplicateName = 'Shared label';

    await page.goto('/dashboard');

    await createKeyViaForm(page, duplicateName, { expectedNameRowCount: 1 });
    await createKeyViaForm(page, duplicateName, { expectedNameRowCount: 2 });

    await expect(
      page.getByRole('button', { name: `View details for ${duplicateName}` }),
    ).toHaveCount(2);
    await expect(page.getByRole('button', { name: 'Create key' })).toBeEnabled();
  });
});