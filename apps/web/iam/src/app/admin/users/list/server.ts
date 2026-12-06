import 'server-only';

import { auth } from '@ta/auth/next';
import { db, user } from '@ta/db';
import { defaultTableSortOrder, tableSortOrder } from '@ta/ui/table';
import { asc, count, desc, ilike, or } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  ADMIN_USERS_SORT_FIELDS,
  type AdminUsersListPathQuery,
  adminUsersPageCount,
  adminUsersPageSizeQueryParam,
  buildAdminUsersListPath,
  parseAdminUsersListSort,
  parseAdminUsersPage,
  parseAdminUsersSearchQuery,
  resolveAdminUsersPageSize,
} from './utils';

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  emailVerified: boolean;
  createdAt: Date;
};

export type AdminUsersListResult = {
  users: AdminUserRow[];
  total: number;
  pageCount: number;
  /** Normalized `/admin/users` query (page + optional pageSize, q, sort, order). */
  query: AdminUsersListPathQuery;
};

function toAdminUserRow(source: {
  id: string;
  name: string;
  email: string;
  role?: string | null | undefined;
  emailVerified: boolean;
  createdAt: Date | string;
}): AdminUserRow {
  const createdAt =
    source.createdAt instanceof Date ? source.createdAt : new Date(source.createdAt);
  return {
    id: source.id,
    name: source.name,
    email: source.email,
    role: source.role ?? null,
    emailVerified: source.emailVerified,
    createdAt,
  };
}

function adminUsersSearchIlikePattern(query: string): string {
  const escaped = query.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
  return `%${escaped}%`;
}

export async function loadAdminUsersList(searchParams: {
  page?: string | string[];
  pageSize?: string | string[];
  q?: string | string[];
  sort?: string | string[];
  order?: string | string[];
}): Promise<AdminUsersListResult> {
  const pageSizeQuery = adminUsersPageSizeQueryParam(searchParams);
  const pageSize = resolveAdminUsersPageSize(searchParams);
  const page = parseAdminUsersPage(searchParams.page);
  const searchQuery = parseAdminUsersSearchQuery(searchParams.q);
  const listSort = parseAdminUsersListSort(searchParams);
  const sortOrder = listSort?.order ?? defaultTableSortOrder;

  const query: AdminUsersListPathQuery = {
    page,
    ...(pageSizeQuery !== undefined ? { pageSize: pageSizeQuery } : {}),
    ...(searchQuery !== undefined ? { q: searchQuery } : {}),
    ...(listSort !== undefined ? { sort: listSort.sort, order: listSort.order } : {}),
  };

  const offset = (page - 1) * pageSize;

  let users: AdminUserRow[];
  let total: number;

  if (searchQuery) {
    const pattern = adminUsersSearchIlikePattern(searchQuery);
    const where = or(ilike(user.email, pattern), ilike(user.name, pattern));

    const [totalRow] = await db.select({ value: count() }).from(user).where(where);
    total = Number(totalRow?.value ?? 0);

    const rows = await db
      .select()
      .from(user)
      .where(where)
      .orderBy(
        listSort?.sort === ADMIN_USERS_SORT_FIELDS.created && sortOrder === tableSortOrder.asc
          ? asc(user.createdAt)
          : desc(user.createdAt),
      )
      .limit(pageSize)
      .offset(offset);

    users = rows.map(toAdminUserRow);
  } else {
    const result = await auth.api.listUsers({
      query: {
        limit: pageSize,
        offset,
        ...(listSort?.sort === ADMIN_USERS_SORT_FIELDS.created
          ? { sortBy: 'createdAt' as const, sortDirection: sortOrder }
          : {}),
      },
      headers: await headers(),
    });
    users = (result.users ?? []).map(toAdminUserRow);
    total = result.total ?? 0;
  }

  const pageCount = adminUsersPageCount(total, pageSize);
  if (page > pageCount) {
    redirect(buildAdminUsersListPath({ ...query, page: pageCount }));
  }

  return {
    users,
    total,
    pageCount,
    query,
  };
}
