const DEFAULT_ADMIN_USERS_PAGE_SIZE = 50;
const ADMIN_USERS_PAGE_SIZE_ENV = 'IAM_ADMIN_USERS_PAGE_SIZE';

/** Users per page on `/admin/users` (`IAM_ADMIN_USERS_PAGE_SIZE`, default 50). */
export function getAdminUsersPageSize(): number {
  const raw = process.env[ADMIN_USERS_PAGE_SIZE_ENV]?.trim();
  if (!raw) {
    return DEFAULT_ADMIN_USERS_PAGE_SIZE;
  }
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_ADMIN_USERS_PAGE_SIZE;
  }
  return parsed;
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
