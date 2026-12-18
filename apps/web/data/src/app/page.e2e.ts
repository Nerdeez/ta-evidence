/**
 * E2e tests for `@ta/web-data` (dashboard access, header account menu) on Portless `data.*.localhost`.
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn, getAuthBaseUrl } from '@ta/auth/testing';

const loginUrlPattern = new RegExp(
  `${getAuthBaseUrl().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/login`,
);

test.describe('data dashboard', () => {
  test('redirects signed-out visitors to IAM login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(loginUrlPattern);
  });

  test.describe('regular user', () => {
    beforeEachSignIn();

    test('shows access denied', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Access denied' })).toBeVisible();
    });
  });

  test.describe('data manager', () => {
    beforeEachSignIn({ role: 'dataManager' });

    test('loads the dashboard', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Data dashboard' })).toBeVisible();
    });
  });

  test.describe('admin', () => {
    beforeEachSignIn({ role: 'admin' });

    test('loads the dashboard', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('heading', { name: 'Data dashboard' })).toBeVisible();
    });
  });
});

test.describe('account menu', () => {
  test.describe('admin', () => {
    const testUser = beforeEachSignIn({ role: 'admin' });

    test('signs out from the header menu', async ({ page }) => {
      const { name } = await testUser;
      await page.goto('/');      
      await page.getByRole('banner').getByRole('button', { name }).click();
      await page.getByRole('menuitem', { name: 'Log out' }).click();
      await expect(page).toHaveURL(loginUrlPattern);      
    });
  });
});
