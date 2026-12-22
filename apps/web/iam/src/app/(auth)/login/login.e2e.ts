/**
 * E2e tests for the login screen.
 */

import { expect, test } from '@playwright/test';
import { beforeEachSignIn, createTestUser } from '@ta/auth/testing';
import { db, user } from '@ta/db';
import { getPublicOrigin } from '@ta/workspace';
import { eq } from 'drizzle-orm';

const siteUrl = process.env['E2E_SITE_URL']?.trim();
const portfoliosUrl = `${getPublicOrigin('PORTFOLIOS')}/`;

test.describe('login', () => {
  test.describe.configure({ mode: 'serial' });

  const testUser = createTestUser();

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('visits the login page', async ({ page }) => {
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByLabel('Email')).toBeVisible();
  });

  test('shows site header on the login page', async ({ page }) => {
    await expect(page.getByRole('banner')).toBeVisible();
  });

  test('opens My Portfolios after sign-in and keeps IAM API keys accessible', async ({ page }) => {
    const { email, password, name } = await testUser;
    const banner = page.getByRole('banner');

    await expect(banner.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(banner.getByRole('link', { name: 'Sign up' })).toBeVisible();

    await page.locator('#login-email').fill(email);
    await page.locator('#login-password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.waitForURL(portfoliosUrl);
    await expect(page.getByRole('heading', { name: 'My Portfolios' })).toBeVisible();

    const authenticatedBanner = page.getByRole('banner');
    await expect(authenticatedBanner.getByLabel(name)).toBeVisible();
    await expect(authenticatedBanner.getByRole('link', { name: 'Sign in' })).toBeHidden();
    await expect(authenticatedBanner.getByRole('link', { name: 'Sign up' })).toBeHidden();

    await authenticatedBanner.getByRole('button', { name }).click();
    await page.getByRole('menuitem', { name: 'API keys' }).click();
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByRole('heading', { name: 'API keys', exact: true })).toBeVisible();
  });
});

test.describe('portfolios and IAM session', () => {
  const testUser = beforeEachSignIn();

  test('signing out from portfolios clears the shared session', async ({ page }) => {
    const { name } = await testUser;
    await page.goto(portfoliosUrl);
    const authenticatedBanner = page.getByRole('banner');
    await authenticatedBanner.getByRole('button', { name }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();

    await expect(page).toHaveURL('/login');

    const loggedOutBanner = page.getByRole('banner');
    await expect(loggedOutBanner.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(loggedOutBanner.getByRole('link', { name: 'Sign up' })).toBeVisible();
    await expect(loggedOutBanner.getByRole('button', { name })).toBeHidden();

    await page.goto(portfoliosUrl);
    await expect(page).toHaveURL('/login');
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });
});

test.describe('unverified session', () => {
  const testUser = beforeEachSignIn();

  test('portfolios sends unverified users to IAM verification', async ({ page }) => {
    const { id } = await testUser;
    await db.update(user).set({ emailVerified: false }).where(eq(user.id, id));

    await page.goto(portfoliosUrl);
    await expect(page).toHaveURL('/verify-email');
    await expect(page.getByRole('heading', { name: 'Verify your email' })).toBeVisible();
  });
});

if (siteUrl) {
  const origin = siteUrl;

  test.describe('HTTPS site and account session', () => {
    const testUser = beforeEachSignIn();

    test('shares the IAM session with the site and signs out from there', async ({ page }) => {
      const { name } = await testUser;
      await page.goto(origin);
      await page.getByRole('banner').getByRole('button', { name }).click();
      await page.getByRole('menuitem', { name: 'Log out' }).click();
      await expect(page).toHaveURL('/login');

      await page.goto(origin);
      await expect(page.getByRole('banner').getByRole('link', { name: 'Sign in' })).toBeVisible();
    });
  });
}
