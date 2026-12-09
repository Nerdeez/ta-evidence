/**
 * Playwright helpers for the dashboard API key create flow.
 */

import { expect, type Page } from '@playwright/test';

export async function dismissCreateSuccessDialog(page: Page) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(dialog).not.toBeVisible();
}

export async function createKeyViaForm(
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
