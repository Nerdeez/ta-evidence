import { expect, type Page, test } from '@playwright/test';
import { createTestUser, type E2eSignInCredentials, getAuthBaseUrl } from '@ta/auth/testing';

const loginUrl = `${getAuthBaseUrl()}/login`;

async function signIn(page: Page, { email, password }: E2eSignInCredentials) {
  await page.goto(loginUrl);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('/');
}

test('redirects signed-out visitors to IAM login', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(loginUrl);
  await expect(page.getByRole('heading', { name: 'My Portfolios' })).toBeHidden();
});

for (const role of ['user', 'dataManager', 'admin']) {
  test.describe(role, () => {
    const testUser = createTestUser({ role });

    test('can sign in through IAM and see the empty portfolio list', async ({ page }) => {
      const user = await testUser;
      await signIn(page, user);

      await expect(page.getByRole('banner').getByRole('button', { name: user.name })).toBeVisible();
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { name: 'My Portfolios' })).toBeVisible();
      await expect(main.getByText('You don’t have any portfolios yet.')).toBeVisible();
    });
  });
}

test.describe('portfolio creation', () => {
  const owner = createTestUser();
  const otherUser = createTestUser({ role: 'admin' });

  test('persists multiple private portfolios and keeps them out of another account', async ({
    page,
  }) => {
    const creator = await owner;
    await signIn(page, creator);
    const name = page.getByLabel('Portfolio name');
    const create = page.getByRole('button', { name: 'Create portfolio' });
    const list = page.getByRole('list', { name: 'My portfolios' });

    await name.fill('   ');
    await create.click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('Enter a portfolio name');
    await expect(list).toHaveCount(0);

    for (const title of ['Retirement', 'Growth']) {
      await name.fill(title);
      await create.click();
      const row = list.getByRole('listitem').filter({ hasText: title });
      await expect(row.getByRole('heading', { name: title })).toBeVisible();
      await expect(row.getByText('admin', { exact: true })).toBeVisible();
      await expect(row.getByText('private', { exact: true })).toBeVisible();
      await expect(name).toHaveValue('');
    }

    await page.reload();
    await expect(list.getByRole('heading')).toHaveText(['Growth', 'Retirement']);
    await page.getByRole('banner').getByRole('button', { name: creator.name }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await page.waitForURL(loginUrl);
    await signIn(page, await otherUser);
    await expect(page.getByText('You don’t have any portfolios yet.')).toBeVisible();
    await expect(list).toHaveCount(0);
  });
});
