import { Badge } from '@ta/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSortHeaderLink,
  tableColumnAriaSort,
  tableSortOrder,
} from '@ta/ui/table';
import Link from 'next/link';

import type { AdminUserRow } from '../row';
import {
  ADMIN_USERS_CREATED_SORT,
  type AdminUsersListPathQuery,
  type AdminUsersSortColumnLinkState,
  adminUsersSortColumnLink,
  buildAdminUsersUserPath,
  formatAdminUserDate,
} from './utils';

export type AdminUsersListProps = {
  users: AdminUserRow[];
  query: AdminUsersListPathQuery;
};

function RoleCell({ role }: { role: string | null }) {
  if (!role?.trim()) {
    return <span className="text-muted-foreground">user</span>;
  }
  return <span className="font-mono text-sm">{role}</span>;
}

function VerifiedBadge({ verified }: { verified: boolean }) {
  if (verified) {
    return <Badge variant="secondary">Verified</Badge>;
  }
  return (
    <Badge variant="outline" className="text-muted-foreground">
      Unverified
    </Badge>
  );
}

function createdSortScreenReaderHint(
  order: AdminUsersSortColumnLinkState['order'],
  nextOrder: AdminUsersSortColumnLinkState['nextOrder'],
): string {
  const directionLabel = (value: typeof nextOrder) =>
    value === tableSortOrder.asc ? 'oldest first' : 'newest first';
  if (order === undefined) {
    return 'Sort by created date';
  }
  return `Sorted by created date ${directionLabel(order)}. Activate to sort ${directionLabel(nextOrder)}.`;
}

export function AdminUsersList({ users, query }: AdminUsersListProps) {
  const createdColumnSort = adminUsersSortColumnLink(query, ADMIN_USERS_CREATED_SORT);

  if (users.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
        {query.q ? `No users match “${query.q}”.` : 'No users found.'}
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Email verified</TableHead>
            <TableHead aria-sort={tableColumnAriaSort(createdColumnSort.order)}>
              <TableSortHeaderLink
                href={createdColumnSort.href}
                screenReaderHint={createdSortScreenReaderHint(
                  createdColumnSort.order,
                  createdColumnSort.nextOrder,
                )}
                {...(createdColumnSort.order !== undefined
                  ? { order: createdColumnSort.order }
                  : {})}
              >
                Created
              </TableSortHeaderLink>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                <Link className="hover:underline" href={buildAdminUsersUserPath(user.id)}>
                  {user.name}
                </Link>
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <RoleCell role={user.role} />
              </TableCell>
              <TableCell>
                <VerifiedBadge verified={user.emailVerified} />
              </TableCell>
              <TableCell className="text-muted-foreground tabular-nums">
                <time dateTime={user.createdAt.toISOString()}>
                  {formatAdminUserDate(user.createdAt)}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
