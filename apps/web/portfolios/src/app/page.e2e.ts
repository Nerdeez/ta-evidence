import { expect, test } from '@playwright/test';
import { createTestUser, getAuthBaseUrl } from '@ta/auth/testing';

const loginUrl = `${getAuthBaseUrl()}/login`;

test('redirects signed-out visitors to IAM login', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(loginUrl);
  await expect(page.getByRole('heading', { name: 'My Portfolios' })).toBeHidden();
});

for (const role of ['user', 'dataManager', 'admin']) {
  test.describe(role, () => {
    const testUser = createTestUser({ role });

    test('can sign in through IAM and see the empty portfolio list', async ({ page }) => {
      const { email, password, name } = await testUser;
      await page.goto(loginUrl);
      await page.getByLabel('Email').fill(email);
      await page.getByLabel('Password', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Sign in' }).click();

      await expect(page).toHaveURL('/');
      await expect(page.getByRole('banner').getByRole('button', { name })).toBeVisible();
      const main = page.getByRole('main');
      await expect(main.getByRole('heading', { name: 'My Portfolios' })).toBeVisible();
      await expect(main.getByText('You don’t have any portfolios yet.')).toBeVisible();
    });
  });
}
