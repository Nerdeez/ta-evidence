/**
 * Test-only helpers for `@ta/auth`. Do not import from production app code.
 */
export {
  apiKeyHeaders,
  type CreateUserApiKeyInput,
  createTestApiKey,
  createUserApiKey,
  expireUserApiKeyForE2e,
} from './testing/api-key.js';
export {
  beforeEachSignIn,
  type E2eSignInCredentials,
  signInTestUser,
} from './testing/signin.js';
export {
  type CreateTestUserOptions,
  cleanupE2eSignup,
  createTestUser,
  type E2eSignupCredentials,
  type E2eSignupCredentialsBinder,
  e2eSignupCredentials,
  e2eSignupPassword,
} from './testing/user.js';
