/**
 * E2e tests for `/admin/users` access control (admin-only).
 */

import { randomUUID } from 'node:crypto';

import { expect, type Page, test } from '@playwright/test';
import { beforeEachSignIn, createTestUser, signInTestUser } from '@ta/auth/testing';
import { apikey, db, user } from '@ta/db';
import { eq } from 'drizzle-orm';

import { createKeyViaForm } from '@/test';

test.describe('users', () => {
  test('redirects unauthenticated visitors to login', async ({ page }) => {
    await page.goto('/admin/users');
    await expect(page).toHaveURL(/\/login$/);
  });

  test.describe('regular user', () => {
    beforeEachSignIn();

    /** Existing admin account used only as a target id for detail URLs. */
    const listPermittedUser = createTestUser({ role: 'admin' });

    test('denies the users list without list permission', async ({ page }) => {
      const response = await page.goto('/admin/users');
      expect(response?.status()).toBe(403);
      await expect(page).toHaveURL(/\/admin\/users$/);
      await expect(page.getByRole('heading', { name: 'Access denied', level: 1 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).not.toBeVisible();
    });

    test('denies user detail without list permission', async ({ page }) => {
      const { id } = await listPermittedUser;
      const response = await page.goto(`/admin/users/${id}`);
      expect(response?.status()).toBe(403);
      await expect(page).toHaveURL(`/admin/users/${id}`);
      await expect(page.getByRole('heading', { name: 'Access denied', level: 1 })).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'User not found', level: 1 }),
      ).not.toBeVisible();
    });
  });

  test.describe('admin user', () => {
    // Shared admin + DB tweaks; serial avoids auth races across workers.
    test.describe.configure({ mode: 'serial' });

    const adminUser = beforeEachSignIn({ role: 'admin' });

    test('lists users in a table', async ({ page }) => {
      const { email } = await adminUser;

      await page.goto('/admin/users?pageSize=50');
      await expect(page).toHaveURL(/\/admin\/users\?pageSize=50$/);
      await expect(page.getByRole('heading', { name: 'Users', level: 1 })).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Email', exact: true })).toBeVisible();
      await expect(page.getByRole('cell', { name: email, exact: true })).toBeVisible();
    });

    test.describe('search', () => {
      test('filters by email', async ({ page }) => {
        const { email } = await adminUser;

        await page.goto(`/admin/users?q=${encodeURIComponent(email)}`);
        await expect(page.getByRole('cell', { name: email, exact: true })).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);
      });

      test('filters by name', async ({ page }) => {
        const admin = await adminUser;
        const token = `NmSrch${randomUUID().slice(0, 8)}`;
        await db
          .update(user)
          .set({ name: `${token} Display` })
          .where(eq(user.id, admin.id));

        await page.goto(`/admin/users?q=${encodeURIComponent(token)}`);
        await expect(
          page.getByRole('cell', { name: `${token} Display`, exact: true }),
        ).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);
      });

      test.describe('pagination', () => {
        const fillerUser = createTestUser();

        test('keeps q across pages', async ({ page }) => {
          const signedInAdmin = await adminUser;
          const filler = await fillerUser;
          const token = `PgSrch${randomUUID().slice(0, 8)}`;
          await db
            .update(user)
            .set({ name: `${token} Admin` })
            .where(eq(user.id, signedInAdmin.id));
          await db
            .update(user)
            .set({ name: `${token} Filler` })
            .where(eq(user.id, filler.id));

          const pager = page.getByRole('navigation', { name: 'pagination' });
          await page.goto(`/admin/users?q=${encodeURIComponent(token)}&pageSize=1`);
          await expect(pager).toBeVisible();
          await expect(page.getByText(/^Page 1 of 2/)).toBeVisible();
          await expect(page.locator('tbody tr')).toHaveCount(1);

          await pager.getByRole('link', { name: 'Go to next page' }).click();
          await expect(page).toHaveURL(
            `/admin/users?q=${encodeURIComponent(token)}&pageSize=1&page=2`,
          );
          await expect(page.getByText(/^Page 2 of 2/)).toBeVisible();
          await expect(page.locator('tbody tr')).toHaveCount(1);
        });
      });
    });

    test.describe('sort by created', () => {
      const fillerUser = createTestUser();

      async function rowCreatedAtIso(page: Page): Promise<string[]> {
        return page
          .locator('tbody time[datetime]')
          .evaluateAll((times) => times.map((time) => time.getAttribute('datetime') ?? ''));
      }

      test('orders by created and keeps sort across pages', async ({ page }) => {
        const signedInAdmin = await adminUser;
        const filler = await fillerUser;
        const token = `CrSrt${randomUUID().slice(0, 8)}`;
        const older = new Date('2019-06-01T12:00:00.000Z');
        const newer = new Date('2023-06-01T12:00:00.000Z');

        await db
          .update(user)
          .set({ name: `${token} Older`, createdAt: older })
          .where(eq(user.id, filler.id));
        await db
          .update(user)
          .set({ name: `${token} Newer`, createdAt: newer })
          .where(eq(user.id, signedInAdmin.id));

        const listUrl = `/admin/users?q=${encodeURIComponent(token)}&sort=created&order=asc&pageSize=1`;
        await page.goto(listUrl);
        await expect(page).toHaveURL(listUrl);

        const pageOneDates = await rowCreatedAtIso(page);
        expect(pageOneDates).toHaveLength(1);
        expect(pageOneDates[0]).toBe(older.toISOString());

        const pager = page.getByRole('navigation', { name: 'pagination' });
        await pager.getByRole('link', { name: 'Go to next page' }).click();
        await expect(page).toHaveURL(
          `/admin/users?q=${encodeURIComponent(token)}&sort=created&order=asc&pageSize=1&page=2`,
        );

        const pageTwoDates = await rowCreatedAtIso(page);
        expect(pageTwoDates).toHaveLength(1);
        expect(pageTwoDates[0]).toBe(newer.toISOString());
      });
    });

    test.describe('user detail', () => {
      test('opens when clicking a name in the users table', async ({ page }) => {
        const admin = await adminUser;
        const detailHref = `/admin/users/${admin.id}`;

        await page.goto(`/admin/users?q=${encodeURIComponent(admin.email)}`);
        await expect(page.getByRole('table')).toBeVisible();

        const row = page.locator('tbody tr');
        await expect(row).toHaveCount(1);

        const nameLink = row.locator(`a[href="${detailHref}"]`);
        const displayedName = (await nameLink.textContent())?.trim() ?? '';
        expect(displayedName.length).toBeGreaterThan(0);
        await nameLink.click();

        await expect(page).toHaveURL(detailHref);
        await expect(page.getByRole('heading', { name: displayedName, level: 1 })).toBeVisible();
        await expect(page.getByText(admin.email)).toBeVisible();
        await expect(page.getByRole('link', { name: '← Users' })).toBeVisible();
      });

      test('shows not found for a user id that does not exist', async ({ page }) => {
        await adminUser;

        const missingId = '00000000-0000-4000-8000-000000000000';
        const response = await page.goto(`/admin/users/${missingId}`);
        expect(response?.status()).toBe(404);
        await expect(page.getByRole('heading', { name: 'User not found', level: 1 })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Back to users' })).toBeVisible();
      });

      test.describe('roles', () => {
        const targetUser = createTestUser();

        test('grants data manager role to another user', async ({ page }) => {
          await adminUser;
          const target = await targetUser;

          await page.goto(`/admin/users/${target.id}`);
          await expect(page.getByRole('heading', { name: 'Permissions', level: 2 })).toBeVisible();

          const dataManager = page.getByRole('checkbox', { name: 'Data manager' });
          await expect(dataManager).not.toBeChecked();
          await dataManager.check();
          await page.getByRole('button', { name: 'Save roles' }).click();

          await expect(page.getByText('user, dataManager')).toBeVisible();

          await page.goto('/admin/users?pageSize=50');
          const row = page.locator('tbody tr').filter({ hasText: target.email });
          await expect(row).toHaveCount(1);
          await expect(row.getByText(/dataManager/)).toBeVisible();
        });

        test('blocks removing own admin role', async ({ page }) => {
          const admin = await adminUser;

          await page.goto(`/admin/users/${admin.id}`);
          const adminRole = page.getByRole('checkbox', { name: 'Admin' });
          await expect(adminRole).toBeChecked();
          await adminRole.uncheck();
          await page.getByRole('button', { name: 'Save roles' }).click();

          await expect(
            page.getByText('You cannot remove your own admin role.', { exact: true }),
          ).toBeVisible();
        });
      });

      test.describe('impersonation', () => {
        const regularUser = createTestUser();
        const otherAdminUser = createTestUser({ role: 'admin' });

        test('shows the impersonated user API keys on the dashboard', async ({ page }) => {
          const regular = await regularUser;
          const admin = await adminUser;
          const keyName = `Impersonate ${randomUUID().slice(0, 8)}`;

          await db.delete(apikey).where(eq(apikey.referenceId, regular.id));

          await signInTestUser(page, { email: regular.email, password: regular.password });
          await page.goto('/dashboard');
          await createKeyViaForm(page, keyName);

          await signInTestUser(page, { email: admin.email, password: admin.password });
          await page.goto(`/admin/users/${regular.id}`);
          await page.getByRole('button', { name: 'Impersonate user' }).click();

          await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15_000 });
          await expect(
            page.getByRole('button', { name: `View details for ${keyName}` }),
          ).toBeVisible();
        });

        test('does not offer impersonation for admin accounts', async ({ page }) => {
          await adminUser;
          const target = await otherAdminUser;

          await page.goto(`/admin/users/${target.id}`);

          await expect(page.getByRole('button', { name: 'Impersonate user' })).toHaveCount(0);
          await expect(
            page.getByRole('heading', { name: 'Impersonation', level: 2 }),
          ).not.toBeVisible();
        });
      });
    });

    test.describe('pagination', () => {
      /** Second user so `total > 1` when page size is 1. */
      const fillerUser = createTestUser();

      test('navigates with one user per page', async ({ page }) => {
        await adminUser;
        await fillerUser;

        const pager = page.getByRole('navigation', { name: 'pagination' });
        await page.goto('/admin/users?pageSize=1');
        await expect(pager).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);
        await expect(page.getByText(/^Page 1 of \d+/)).toBeVisible();

        const nextPage = pager.getByRole('link', { name: 'Go to next page' });
        await expect(nextPage).toBeVisible();
        await nextPage.click();
        await expect(page).toHaveURL(/\/admin\/users\?pageSize=1&page=2$/);
        await expect(page.getByText(/^Page 2 of \d+/)).toBeVisible();
        await expect(page.locator('tbody tr')).toHaveCount(1);

        await pager.getByRole('link', { name: 'Go to previous page' }).click();
        await expect(page).toHaveURL(/\/admin\/users\?pageSize=1$/);
        await expect(page.getByText(/^Page 1 of \d+/)).toBeVisible();
      });
    });
  });
});
