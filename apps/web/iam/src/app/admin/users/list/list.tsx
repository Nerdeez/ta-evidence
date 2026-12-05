import { Badge } from '@ta/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ta/ui/table';

import type { AdminUserRow } from './server';
import { formatAdminUserDate } from './utils';

export type AdminUsersListProps = {
  users: AdminUserRow[];
  searchQuery?: string;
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

export function AdminUsersList({ users, searchQuery }: AdminUsersListProps) {
  if (users.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
        {searchQuery ? `No users match “${searchQuery}”.` : 'No users found.'}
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
            <TableHead>Created</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <RoleCell role={user.role} />
              </TableCell>
              <TableCell>
                <VerifiedBadge verified={user.emailVerified} />
              </TableCell>
              <TableCell className="text-muted-foreground tabular-nums">
                {formatAdminUserDate(user.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
