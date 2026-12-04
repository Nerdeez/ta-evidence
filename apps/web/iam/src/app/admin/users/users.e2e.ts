/**
 * E2e tests for `/admin/users` access control (admin-only).
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn, createTestUser } from '@ta/auth/testing';

test.describe('users', () => {
  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe('regular user', () => {
    beforeEachSignIn();

    test('denies users without list permission', async ({ page }) => {
      const response = await page.goto('/admin/users');
      expect(response?.status()).toBe(403);
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('heading', { name: 'Access denied', level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).not.toBeVisible();
    });
  });

  test.describe('admin user', () => {
    const adminUser = beforeEachSignIn({ role: 'admin' });

    test('lists users in a table', async ({ page }) => {
      const { email } = await adminUser;

      await page.goto('/admin/users?pageSize=50');
      await expect(page).toHaveURL(/\/admin\/users\?pageSize=50$/);
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Email', exact: true })).toBeVisible();
      await expect(page.getByRole('cell', { name: email, exact: true })).toBeVisible();
    });

    test.describe('pagination', () => {
      /** Second user so `total > 1` when page size is 1. */
      const fillerUser = createTestUser();

      test('navigates with one user per page', async ({ page }) => {
        await fillerUser;

        const pager = page.getByRole('navigation', { name: 'pagination' });
        await page.goto('/admin/users?pageSize=1');
        await expect(pager).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);
        await expect(page.getByText(/^Page 1 of \d+/)).toBeVisible();

        const nextPage = pager.getByRole('link', { name: 'Go to next page' });
        await expect(nextPage).toBeVisible();
        await nextPage.click();
        await expect(page).toHaveURL(/\/admin\/users\?page=2&pageSize=1$/);
        await expect(page.getByText(/^Page 2 of \d+/)).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);

        await pager.getByRole('link', { name: 'Go to previous page' }).click();
        await expect(page).toHaveURL(/\/admin\/users\?pageSize=1$/);
        await expect(page.getByText(/^Page 1 of \d+/)).toBeVisible();
      });
    });
  });
});
