/**
 * E2e tests for the inline create API key form (active key limit).
 */

import { expect, type Page, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';
import { apikey, db } from '@ta/db';
import { eq } from 'drizzle-orm';

import { activeApiKeyLimitMessage, formatApiKeyEnvLine, getMaxActiveApiKeys } from '../utils';

async function dismissCreateSuccessDialog(page: Page) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).not.toBeVisible();
}

async function createKeyViaForm(
  page: Page,
  name: string,
  options?: { expectedNameRowCount?: number },
) {
  const expectedCount = options?.expectedNameRowCount ?? 1;
  await page.locator('#api-key-create-name').fill(name);
  await page.getByRole('button', { name: 'Create key' }).click();
  await dismissCreateSuccessDialog(page);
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

  test('opens a success dialog with the full secret and snippets', async ({ page, context }) => {
    const keyName = 'Reveal dialog key';

    const baseUrl = process.env['E2E_BASE_URL']?.replace(/\/$/, '') ?? 'http://localhost:3001';
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseUrl });

    await page.goto('/dashboard');
    await page.locator('#api-key-create-name').fill(keyName);
    await page.getByRole('button', { name: 'Create key' }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole('heading', { name: keyName, level: 2 })).toBeVisible();
    await expect(
      dialog.getByText('Store this key in a secure place. It will not be shown again.'),
    ).toBeVisible();

    const secret = await dialog.getByRole('textbox', { name: 'API key secret' }).inputValue();
    expect(secret.length).toBeGreaterThan(8);
    expect(secret).not.toContain('*****');

    await expect(dialog.getByText(formatApiKeyEnvLine(secret))).toBeVisible();
    await expect(dialog.getByText(/\/v1\/security/)).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Copy key' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Copy key' }).click();
    await expect(dialog.getByRole('button', { name: 'Copied' })).toBeVisible();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole('button', { name: `View details for ${keyName}` })).toBeVisible();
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
