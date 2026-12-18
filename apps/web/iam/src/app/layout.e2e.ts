/**
 * E2e tests for the root layout and Data nav on `@ta/web-iam` (Portless `account.*.localhost`).
 */

import { expect, type Page, test } from '@playwright/test';
import { beforeEachSignIn } from '@ta/auth/testing';
import { getPublicOrigin } from '@ta/workspace';

function headerUsersLink(page: Page) {
  return page.locator('header').getByRole('link', { name: 'Users' });
}

function headerDataLink(page: Page) {
  return page.locator('header').getByRole('link', { name: 'Data' });
}

const dataAppUrl = getPublicOrigin('DATA');

test.describe('layout', () => {
  test.describe('regular user', () => {
    beforeEachSignIn();

    test('does not show the Users link in the header', async ({ page }) => {
      await page.goto('/dashboard');
      await expect(headerUsersLink(page)).toBeHidden();
    });

    test('does not show the Data link in the header', async ({ page }) => {
      await page.goto('/dashboard');
      await expect(headerDataLink(page)).toBeHidden();
    });
  });

  test.describe('data manager', () => {
    beforeEachSignIn({ role: 'dataManager' });

    test('shows the Data link in the header pointing at the data app', async ({ page }) => {
      await page.goto('/dashboard');
      const link = headerDataLink(page);      
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', dataAppUrl);
    });
  });

  test.describe('admin', () => {
    beforeEachSignIn({ role: 'admin' });

    test('shows the Users link in the header and navigates to admin users', async ({ page }) => {
      await page.goto('/dashboard');
      const link = headerUsersLink(page);
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(/\/admin\/users$/);
    });

    test('shows the Data link in the header pointing at the data app', async ({ page }) => {
      await page.goto('/dashboard');
      const link = headerDataLink(page);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', dataAppUrl);
    });
  });
});
