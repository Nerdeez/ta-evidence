const DEFAULT_ADMIN_USERS_PAGE_SIZE = 50;
const MAX_ADMIN_USERS_PAGE_SIZE = 100;
const ADMIN_USERS_PAGE_SIZE_ENV = 'IAM_ADMIN_USERS_PAGE_SIZE';
const MAX_ADMIN_USERS_SEARCH_LENGTH = 200;

export type AdminUsersListPathQuery = {
  page?: number;
  pageSize?: number;
  q?: string;
};

/**
 * Default and maximum rows per page on `/admin/users` (`IAM_ADMIN_USERS_PAGE_SIZE`, default 50,
 * hard-capped at 100). Optional `?pageSize=` may be lower but not above this value.
 */
export function getAdminUsersPageSize(): number {
  const raw = process.env[ADMIN_USERS_PAGE_SIZE_ENV]?.trim();
  if (!raw) {
    return DEFAULT_ADMIN_USERS_PAGE_SIZE;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_ADMIN_USERS_PAGE_SIZE;
  }
  return Math.min(parsed, MAX_ADMIN_USERS_PAGE_SIZE);
}

function parsePositiveIntParam(raw: string | string[] | undefined): number | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return undefined;
  }
  return parsed;
}

function cappedPageSizeFromQuery(searchParams: {
  pageSize?: string | string[];
}): number | undefined {
  const fromQuery = parsePositiveIntParam(searchParams.pageSize);
  if (fromQuery === undefined) {
    return undefined;
  }
  return Math.min(fromQuery, getAdminUsersPageSize());
}

/** Page size for the list request (`pageSize` query capped at `IAM_ADMIN_USERS_PAGE_SIZE`). */
export function resolveAdminUsersPageSize(searchParams: { pageSize?: string | string[] }): number {
  return cappedPageSizeFromQuery(searchParams) ?? getAdminUsersPageSize();
}

/** When set, pagination links keep this capped `pageSize` query param. */
export function adminUsersPageSizeQueryParam(searchParams: {
  pageSize?: string | string[];
}): number | undefined {
  return cappedPageSizeFromQuery(searchParams);
}

/** Trim and cap `q`; returns undefined when empty after trim. */
export function parseAdminUsersSearchQuery(raw: string | string[] | undefined): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.slice(0, MAX_ADMIN_USERS_SEARCH_LENGTH);
}

export function buildAdminUsersListPath(query: AdminUsersListPathQuery = {}): string {
  const page = query.page ?? 1;
  const params = new URLSearchParams();
  if (query.q) {
    params.set('q', query.q);
  }
  if (query.pageSize !== undefined) {
    params.set('pageSize', String(query.pageSize));
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  const serialized = params.toString();
  return serialized ? `/admin/users?${serialized}` : '/admin/users';
}

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function formatAdminUserDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return dateTimeFormatter.format(date);
}

/** 1-based page index from the `page` search param (invalid or missing → 1). */
export function parseAdminUsersPage(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return 1;
  }
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }
  return parsed;
}

export function adminUsersPageCount(total: number, pageSize: number): number {
  if (total <= 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(total / pageSize));
}
