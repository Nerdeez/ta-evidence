/**
 * Playwright helpers for the dashboard API key create flow.
 */

import { expect, type Page } from '@playwright/test';

/** Waits until the previous create server action finished (button no longer shows "Creating…"). */
async function waitForCreateKeySubmitIdle(page: Page): Promise<void> {
  const creating = page.getByRole('button', { name: 'Creating…' });
  await creating.waitFor({ state: 'visible', timeout: 2_000 }).catch(() => {});
  if (await creating.isVisible().catch(() => false)) {
    await expect(creating).toBeHidden({ timeout: 15_000 });
  }
}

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
  await waitForCreateKeySubmitIdle(page);
  await page.locator('#api-key-create-name').fill(name);
  await expect(page.getByRole('button', { name: 'Create key' })).toBeEnabled({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Create key' }).click();
  // Success dialog opens when the server action finishes (button label is "Creating…" until then).
  await dismissCreateSuccessDialog(page);
  await expect(page.getByRole('button', { name: `View details for ${name}` })).toHaveCount(
    expectedCount,
    { timeout: 15_000 },
  );
}
