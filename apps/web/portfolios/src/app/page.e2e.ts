import { randomUUID } from 'node:crypto';
import { expect, type Page, test } from '@playwright/test';
import { createTestUser, type E2eSignInCredentials, getAuthBaseUrl } from '@ta/auth/testing';
import { accountMenuTrigger, clickAccountMenuItem } from '@ta/test/playwright';

const loginUrl = `${getAuthBaseUrl()}/login`;
const portfolioDetailUrl = /\/[0-9a-f-]{36}$/;

async function signIn(page: Page, { email, password }: E2eSignInCredentials) {
  await page.goto(loginUrl);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/');
}

for (const [route, path] of [
  ['list', '/'],
  ['detail', `/${randomUUID()}`],
] as const) {
  test(`redirects signed-out visitors from the ${route} to IAM login`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(loginUrl);
  });
}

for (const role of ['user', 'dataManager', 'admin']) {
  test.describe(role, () => {
    const testUser = createTestUser({ role });

    test('can sign in through IAM and see the empty portfolio list', async ({ page }) => {
      const user = await testUser;
      await signIn(page, user);

      await expect(accountMenuTrigger(page, user.name)).toBeVisible();
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { name: 'My Portfolios' })).toBeVisible();
      await expect(main.getByText('You don’t have any portfolios yet.')).toBeVisible();
    });
  });
}

test.describe('portfolio creation', () => {
  const owner = createTestUser();
  const otherUser = createTestUser({ role: 'admin' });

  test('opens new portfolios, confirms creation once and keeps them private', async ({ page }) => {
    const creator = await owner;
    await signIn(page, creator);
    const main = page.getByRole('main');
    const name = page.getByLabel('Portfolio name');
    const create = page.getByRole('button', { name: 'Create portfolio' });
    const list = page.getByRole('list', { name: 'My portfolios' });
    const createdToast = page.getByText('Portfolio created', { exact: true });

    await name.fill('   ');
    await create.click();
    await expect(main.getByRole('alert')).toContainText('Enter a portfolio name');
    await expect(page).toHaveURL(/\/$/);
    await expect(list).toHaveCount(0);

    for (const title of ['Retirement', 'Growth']) {
      await name.fill(title);
      await create.click();
      await expect(main.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      await expect(main.getByText('No holdings yet.')).toBeVisible();
      await expect(createdToast).toBeVisible();
      await expect(page).toHaveURL(portfolioDetailUrl);

      await page.reload();
      await expect(main.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      await expect(createdToast).toHaveCount(0);
      await main.getByRole('link', { name: 'Back to My Portfolios' }).click();
      await expect(name).toHaveValue('');
    }

    await page.reload();
    await expect(list.getByRole('link')).toHaveText(['Growth', 'Retirement']);
    await list.getByRole('link', { name: 'Retirement' }).click();
    await expect(main.getByRole('heading', { name: 'Retirement', level: 1 })).toBeVisible();
    await expect(page).toHaveURL(portfolioDetailUrl);
    await expect(createdToast).toHaveCount(0);
    const privatePortfolioUrl = page.url();

    await clickAccountMenuItem(page, creator.name, 'Log out');
    await page.waitForURL(loginUrl);
    await signIn(page, await otherUser);
    await expect(page.getByText('You don’t have any portfolios yet.')).toBeVisible();
    await expect(list).toHaveCount(0);

    for (const path of [privatePortfolioUrl, `/${randomUUID()}`, '/not-a-uuid']) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole('heading', { name: '404', exact: true })).toBeVisible();
    }
  });
});
