/**
 * E2e tests for `/admin/users` access control (admin-only).
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';

test.describe('admin users', () => {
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
    beforeEachSignIn({ role: 'admin' });

    test('allows admins to view the placeholder users page', async ({ page }) => {
      await page.goto('/admin/users');
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
      await expect(page.getByText('Admin user management — coming soon.')).toBeVisible();
    });
  });
});
