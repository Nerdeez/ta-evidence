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

/** Better Auth sign-in API on `@ta/web-iam` (`BETTER_AUTH_URL`). */
function resolveSignInEmailUrl(authApiBaseUrl?: string): string {
  const base = (authApiBaseUrl?.trim() || getAuthBaseUrl()).replace(/\/$/, '');
  return `${base}${SIGN_IN_EMAIL_PATH}`;
}

/** Origin for Better Auth CSRF checks; matches Playwright `baseURL` (see app `.env.e2e`). */
function resolveE2eAuthOrigin(authOrigin?: string): string {
  const explicit = authOrigin?.trim();
  if (explicit) {
    return explicit.replace(/\/$/, '');
  }
  const fromE2e = process.env['E2E_BASE_URL']?.trim();
  if (fromE2e) {
    return fromE2e.replace(/\/$/, '');
  }
  return getAuthBaseUrl();
}

export type SignInTestUserOptions = {
  /**
   * Better Auth HTTP API origin for sign-in. Defaults to IAM (`BETTER_AUTH_URL` / `getAuthBaseUrl()`),
   * even when Playwright `baseURL` is a satellite app.
   */
  authApiBaseUrl?: string;
  /**
   * `Origin` header for Better Auth CSRF checks. Defaults to `E2E_BASE_URL`, then the IAM origin
   * (`BETTER_AUTH_URL`).
   */
  origin?: string;
};

/**
 * Signs in through Better Auth's HTTP API. Cookies are stored on the browser context
 * (shared with `page` via Playwright's request fixture).
 *
 * Posts to IAM's `/api/auth/sign-in/email`. Uses `E2E_BASE_URL` from the app `.env.e2e` for the
 * `Origin` header (satellite apps), not for the request URL.
 */
export async function signInTestUser(
  page: Page,
  { email, password }: E2eSignInCredentials,
  options: SignInTestUserOptions = {},
): Promise<void> {
  // Better Auth CSRF checks require Origin when the context already has session cookies
  // (e.g. switching users after `beforeEachSignIn`). Playwright's API client does not set it.
  const response = await page.request.post(resolveSignInEmailUrl(options.authApiBaseUrl), {
    data: {
      email,
      password,
      callbackURL: '/dashboard',
    },
    headers: {
      Origin: resolveE2eAuthOrigin(options.origin),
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
 * Pass `origin` to override the sign-in `Origin` header (see {@link SignInTestUserOptions}).
 */
export function beforeEachSignIn(
  options: CreateTestUserOptions & SignInTestUserOptions = {},
): ReturnType<typeof createTestUser> {
  const { origin: signInOrigin, authApiBaseUrl, ...userOptions } = options;
  const testUser = createTestUser(userOptions);
  const signInOptions: SignInTestUserOptions = {
    ...(authApiBaseUrl ? { authApiBaseUrl } : {}),
    ...(signInOrigin ? { origin: signInOrigin } : {}),
  };

  test.beforeEach(async ({ page }) => {
    const { email, password } = await testUser;
    await signInTestUser(page, { email, password }, signInOptions);
  });

  return testUser;
}
