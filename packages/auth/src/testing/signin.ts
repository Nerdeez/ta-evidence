/**
 * Playwright helpers for IAM e2e: programmatic sign-in without driving the login UI.
 */
import { expect, type Page, test } from '@playwright/test';

import { getAuthBaseUrl } from '../better-auth/config.js';
import { type CreateTestUserOptions, createTestUser } from './user.js';

const SIGN_IN_EMAIL_PATH = '/api/auth/sign-in/email';

export type E2eSignInCredentials = {
  email: string;
  password: string;
};

/**
 * Signs in through Better Auth's HTTP API. Cookies are stored on the browser context
 * (shared with `page` via Playwright's request fixture).
 */
export async function signInTestUser(
  page: Page,
  { email, password }: E2eSignInCredentials,
): Promise<void> {
  // Better Auth CSRF checks require Origin when the context already has session cookies
  // (e.g. switching users after `beforeEachSignIn`). Playwright's API client does not set it.
  const response = await page.request.post(SIGN_IN_EMAIL_PATH, {
    data: {
      email,
      password,
      callbackURL: '/dashboard',
    },
    headers: {
      Origin: getAuthBaseUrl(),
    },
  });

  expect(
    response.ok(),
    `sign-in failed (${response.status()}): ${await response.text()}`,
  ).toBeTruthy();
}

/**
 * Creates a verified test user (`beforeAll` / `afterAll`) and signs in before each test
 * via the Better Auth API (no login UI).
 *
 * Call synchronously inside `test.describe`. `await` the returned promise in tests for
 * credentials and `userId`. Use {@link createTestUser} instead when a test drives the login form.
 *
 * The user is shared by every test in the `describe`, and each `beforeEach` signs in with the
 * original password. Put tests that change login credentials in their own `describe`.
 *
 * Pass `{ role: 'admin' }` to create an admin user instead of the default `user` role.
 */
export function beforeEachSignIn(
  options: CreateTestUserOptions = {},
): ReturnType<typeof createTestUser> {
  const testUser = createTestUser(options);

  test.beforeEach(async ({ page }) => {
    const { email, password } = await testUser;
    await signInTestUser(page, { email, password });
  });

  return testUser;
}
