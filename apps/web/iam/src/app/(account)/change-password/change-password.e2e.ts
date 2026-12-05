/**
 * E2e tests for the change password screen.
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn, signInTestUser } from '@ta/auth/testing';

test.describe('change password', () => {
  // One shared user + password mutation; avoid overlapping with other auth-heavy workers.
  test.describe.configure({ mode: 'serial' });

  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/change-password');
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe('signed in', () => {
    const signedInUser = beforeEachSignIn();

    test('changes password when signed in', async ({ page }) => {
      test.setTimeout(60_000);

      const { email, password, name } = await signedInUser;
      const newPassword = `${password}-next`;

      await page.goto('/dashboard');

      const banner = page.getByRole('banner');
      await banner.getByRole('button', { name }).click();
      await page.getByRole('menuitem', { name: 'Change password' }).click();
      await expect(page).toHaveURL(/\/change-password$/);
      await page.getByLabel('Current password').fill(password);
      await page.getByLabel('New password', { exact: true }).fill(newPassword);
      await page.getByLabel('Confirm new password').fill(newPassword);
      await page.getByRole('button', { name: 'Update password' }).click();

      await expect(page).toHaveURL(/\/dashboard$/, { timeout: 30_000 });
      await expect(page.getByText('Password updated')).toBeVisible({ timeout: 10_000 });

      await banner.getByRole('button', { name }).click();
      await page.getByRole('menuitem', { name: 'Log out' }).click();
      await expect(page).toHaveURL(/\/login$/);

      // API sign-in (login UI is covered in login.e2e); avoids flaky GET submit before hydration.
      await signInTestUser(page, { email, password: newPassword });
      await page.goto('/dashboard');
      await expect(page).toHaveURL(/\/dashboard$/);
    });
  });
});
