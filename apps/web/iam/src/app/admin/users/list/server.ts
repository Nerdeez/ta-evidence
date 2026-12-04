import 'server-only';

import { auth } from '@ta/auth/next';
import { headers } from 'next/headers';

import {
  adminUsersPageCount,
  adminUsersPageSizeQueryParam,
  parseAdminUsersPage,
  resolveAdminUsersPageSize,
} from './utils';

type ListedUser = Awaited<ReturnType<typeof auth.api.listUsers>>['users'][number];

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
  page: number;
  pageSize: number;
  pageCount: number;
  /** Present when the request included a `pageSize` query param. */
  pageSizeQuery?: number;
};

function toAdminUserRow(user: ListedUser): AdminUserRow {
  const createdAt = user.createdAt instanceof Date ? user.createdAt : new Date(user.createdAt);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? null,
    emailVerified: user.emailVerified,
    createdAt,
  };
}

export async function loadAdminUsersList(searchParams: {
  page?: string | string[];
  pageSize?: string | string[];
}): Promise<AdminUsersListResult> {
  const pageSizeQuery = adminUsersPageSizeQueryParam(searchParams);
  const pageSize = resolveAdminUsersPageSize(searchParams);
  let page = parseAdminUsersPage(searchParams.page);
  const requestHeaders = await headers();

  let offset = (page - 1) * pageSize;
  let result = await auth.api.listUsers({
    query: {
      limit: pageSize,
      offset,
    },
    headers: requestHeaders,
  });

  const total = result.total ?? 0;
  const pageCount = adminUsersPageCount(total, pageSize);
  if (page > pageCount) {
    page = pageCount;
    offset = (page - 1) * pageSize;
    result = await auth.api.listUsers({
      query: {
        limit: pageSize,
        offset,
      },
      headers: requestHeaders,
    });
  }

  return {
    users: (result.users ?? []).map(toAdminUserRow),
    total,
    page,
    pageSize,
    pageCount,
    ...(pageSizeQuery !== undefined ? { pageSizeQuery } : {}),
  };
}
