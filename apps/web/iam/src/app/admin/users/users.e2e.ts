/**
 * E2e tests for `/admin/users` access control (admin-only).
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';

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

      await page.goto('/admin/users');
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Email' })).toBeVisible();
      await expect(page.getByRole('cell', { name: email })).toBeVisible();
    });
  });
});
