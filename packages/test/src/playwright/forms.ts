import { expect, type Locator, type Page } from '@playwright/test';

/**
 * TanStack Form client forms disable submit until the schema passes. After navigation,
 * wait for that disabled state before filling so Playwright does not trigger a native
 * GET form submit before React attaches `preventDefault`.
 */
export async function waitForTanstackSubmitReady(
  page: Page,
  submitButtonName: string,
): Promise<Locator> {
  const submit = page.getByRole('button', { name: submitButtonName });
  await expect(submit).toBeDisabled({ timeout: 15_000 });
  return submit;
}
