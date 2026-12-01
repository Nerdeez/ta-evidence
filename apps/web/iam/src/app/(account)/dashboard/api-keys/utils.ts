/**
 * API key row for the dashboard list (no secret).
 * `maskedKey` is computed on the server from `PublicApiKey` only — never mask in the client.
 */
export type DashboardApiKey = {
  id: string;
  name: string;
  /** Server-derived display fingerprint, e.g. `ta-gRf*****`. */
  maskedKey: string;
  createdAt: Date;
  lastUsedAt: Date | null;
  expiresAt: Date | null;
};

const DEFAULT_MAX_ACTIVE_API_KEYS = 5;
const MAX_ACTIVE_API_KEYS_ENV = 'IAM_MAX_ACTIVE_API_KEYS';

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const relativeTimeFormatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

/** Maximum active API keys per user (`IAM_MAX_ACTIVE_API_KEYS`, default 5). */
export function getMaxActiveApiKeys(): number {
  const raw = process.env[MAX_ACTIVE_API_KEYS_ENV]?.trim();
  if (!raw) {
    return DEFAULT_MAX_ACTIVE_API_KEYS;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_MAX_ACTIVE_API_KEYS;
  }
  return parsed;
}

export function activeApiKeyLimitMessage(maxActiveKeys: number): string {
  return `You have reached the limit of ${maxActiveKeys} active API keys. Delete a key to create another.`;
}

export function formatApiKeyDate(date: Date): string {
  return dateTimeFormatter.format(date);
}

const MAX_RELATIVE_DAYS = 30;

function startOfLocalDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/**
 * Day-resolution relative label ("today", "yesterday", "3 days ago") in the runtime's time zone.
 * Depends on the viewer's time zone, so render it in the browser only.
 */
export function formatLastUsed(date: Date | null, now: Date = new Date()): string {
  if (!date) {
    return 'Never';
  }
  const diffDays = Math.round((startOfLocalDay(date) - startOfLocalDay(now)) / 86_400_000);
  if (Math.abs(diffDays) > MAX_RELATIVE_DAYS) {
    return formatApiKeyDate(date);
  }
  return relativeTimeFormatter.format(diffDays, 'day');
}

export function formatExpiry(date: Date | null): string {
  if (!date) {
    return 'Never';
  }
  return formatApiKeyDate(date);
}

/** Normalize Better Auth / JSON date fields for comparisons and formatting. */
export function asApiKeyDate(value: Date | string | null | undefined): Date | null {
  if (value == null) {
    return null;
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isExpired(expiresAt: Date | string | null): boolean {
  const expiry = asApiKeyDate(expiresAt);
  return expiry !== null && expiry.getTime() < Date.now();
}

/** Env var name documented in dashboard quick-start snippets (not an IAM setting). */
export const API_KEY_ENV_VAR = 'TA_EVIDENCE_API_KEY';

/** Stand-in for the secret in detail view snippets when the full key is not shown. */
export const API_KEY_PLACEHOLDER = 'YOUR_API_KEY';

/** Matches the Better Auth API Key plugin default request header. */
export const API_KEY_HEADER = 'x-api-key';

export const API_QUICK_START_SAMPLE_PATH = '/v1/security?limit=1';

const LOCAL_API_ORIGIN = 'http://localhost:3002';
const PRODUCTION_API_ORIGIN = 'https://api.ta-evidence.com';
/** `process.env` key for the public API origin in dashboard quick-start snippets. */
export const API_ORIGIN_ENV = 'NEXT_PUBLIC_API_STRATEGIES_URL';

function defaultApiQuickStartBaseUrl(): string {
  return process.env.NODE_ENV === 'production' ? PRODUCTION_API_ORIGIN : LOCAL_API_ORIGIN;
}

/** Public API origin for curl examples (`NEXT_PUBLIC_API_STRATEGIES_URL` overrides NODE_ENV default). */
export function getApiQuickStartBaseUrl(): string {
  // Key must be a string literal (not `API_ORIGIN_ENV`) so Next.js inlines it into client bundles.
  const raw = process.env['NEXT_PUBLIC_API_STRATEGIES_URL']?.trim();
  if (!raw) {
    return defaultApiQuickStartBaseUrl();
  }
  return raw.replace(/\/$/, '');
}

export function formatApiKeyEnvLine(key: string): string {
  return `${API_KEY_ENV_VAR}=${key}`;
}

export function formatApiKeyCurlExample(options: {
  baseUrl?: string;
  key: string;
  path?: string;
}): string {
  const baseUrl = (options.baseUrl ?? getApiQuickStartBaseUrl()).replace(/\/$/, '');
  const path = options.path ?? API_QUICK_START_SAMPLE_PATH;
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  return `curl -sS "${url}" \\\n  -H "${API_KEY_HEADER}: ${options.key}"`;
}

export function partitionDashboardApiKeys(keys: DashboardApiKey[]): {
  active: DashboardApiKey[];
  expired: DashboardApiKey[];
} {
  const active: DashboardApiKey[] = [];
  const expired: DashboardApiKey[] = [];
  for (const key of keys) {
    if (isExpired(key.expiresAt)) {
      expired.push(key);
    } else {
      active.push(key);
    }
  }
  return { active, expired };
}
