import {
  defaultTableSortOrder,
  parseTableSortOrder,
  type TableSortOrder,
  toggleTableSortOrder,
} from '@ta/ui/table';

const DEFAULT_ADMIN_USERS_PAGE_SIZE = 50;
const MAX_ADMIN_USERS_PAGE_SIZE = 100;
const ADMIN_USERS_PAGE_SIZE_ENV = 'IAM_ADMIN_USERS_PAGE_SIZE';
const MAX_ADMIN_USERS_SEARCH_LENGTH = 200;

/** Supported `sort` query values for `/admin/users` (extend when adding columns). */
export const ADMIN_USERS_SORT_FIELDS = {
  created: 'created',
} as const;

export type AdminUsersSortField =
  (typeof ADMIN_USERS_SORT_FIELDS)[keyof typeof ADMIN_USERS_SORT_FIELDS];

export const ADMIN_USERS_CREATED_SORT = ADMIN_USERS_SORT_FIELDS.created;

const adminUsersSortFieldSet = new Set<string>(Object.values(ADMIN_USERS_SORT_FIELDS));

export function isAdminUsersSortField(value: string): value is AdminUsersSortField {
  return adminUsersSortFieldSet.has(value);
}

export type AdminUsersSort = {
  sort: AdminUsersSortField;
  order: TableSortOrder;
};

/** Order applied when the URL has no `sort` param. */
export const DEFAULT_ADMIN_USERS_SORT: AdminUsersSort = {
  sort: ADMIN_USERS_SORT_FIELDS.created,
  order: defaultTableSortOrder,
};

export type AdminUsersListPathQuery = {
  page?: number;
  pageSize?: number;
  q?: string;
  sort?: AdminUsersSortField;
  order?: TableSortOrder;
};

function firstSearchParam(raw: string | string[] | undefined): string | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value === '' ? undefined : value;
}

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

export type AdminUsersSortSearchParams = {
  sort?: string | string[];
  order?: string | string[];
};

/** When the URL `sort` matches `sortField`, returns `{ sort, order }`; otherwise undefined. */
export function parseAdminUsersSortForField(
  searchParams: AdminUsersSortSearchParams,
  sortField: AdminUsersSortField,
): AdminUsersSort | undefined {
  const sort = firstSearchParam(searchParams.sort);
  if (sort !== sortField) {
    return undefined;
  }
  return { sort: sortField, order: parseTableSortOrder(firstSearchParam(searchParams.order)) };
}

/** Active list sort from the URL when `sort` is a supported field. */
export function parseAdminUsersListSort(
  searchParams: AdminUsersSortSearchParams,
): AdminUsersSort | undefined {
  const sort = firstSearchParam(searchParams.sort);
  if (!sort || !isAdminUsersSortField(sort)) {
    return undefined;
  }
  return parseAdminUsersSortForField(searchParams, sort);
}

export function buildAdminUsersUserPath(userId: string): string {
  return `/admin/users/${encodeURIComponent(userId)}`;
}

export function buildAdminUsersListPath(query: AdminUsersListPathQuery = {}): string {
  const page = query.page ?? 1;
  const params = new URLSearchParams();
  if (query.q) {
    params.set('q', query.q);
  }
  if (query.sort !== undefined && isAdminUsersSortField(query.sort)) {
    params.set('sort', query.sort);
    params.set('order', query.order ?? defaultTableSortOrder);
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

export type AdminUsersSortColumnLinkState = {
  href: string;
  nextOrder: TableSortOrder;
  order?: TableSortOrder;
};

/** Query fields preserved in pagination/sort links (excludes current `page`). */
export function adminUsersListQueryWithoutPage({
  page: _page,
  ...pathQuery
}: AdminUsersListPathQuery): Omit<AdminUsersListPathQuery, 'page'> {
  return pathQuery;
}

/** Href + indicator state for a server-sorted column header (toggles `order`, resets page). */
export function adminUsersSortColumnLink(
  query: AdminUsersListPathQuery,
  sortField: AdminUsersSortField,
): AdminUsersSortColumnLinkState {
  const pathQuery = adminUsersListQueryWithoutPage(query);
  const activeSort =
    query.sort !== undefined
      ? { sort: query.sort, order: query.order ?? defaultTableSortOrder }
      : DEFAULT_ADMIN_USERS_SORT;
  const isActive = activeSort.sort === sortField;
  const activeOrder = isActive ? activeSort.order : defaultTableSortOrder;
  const nextOrder = isActive ? toggleTableSortOrder(activeOrder) : defaultTableSortOrder;
  return {
    href: buildAdminUsersListPath({ ...pathQuery, sort: sortField, order: nextOrder }),
    nextOrder,
    ...(isActive ? { order: activeOrder } : {}),
  };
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
