/**
 * E2e tests for `/admin/users` access control (admin-only).
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';
import { db, user } from '@ta/db';
import { eq } from 'drizzle-orm';

test.describe('admin users', () => {
  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe('regular user', () => {
    beforeEachSignIn();

    test('redirects non-admin users to the dashboard', async ({ page }) => {
      await page.goto('/admin/users');
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(page.getByRole('heading', { name: 'API keys', level: 1 })).toBeVisible();
    });
  });

  test.describe('admin user', () => {
    const testUser = beforeEachSignIn();

    test.beforeEach(async () => {
      const { id } = await testUser;
      await db.update(user).set({ role: 'admin' }).where(eq(user.id, id));
    });

    test('allows admins to view the placeholder users page', async ({ page }) => {
      await page.goto('/admin/users');
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
      await expect(page.getByText('Admin user management — coming soon.')).toBeVisible();
    });
  });
});
