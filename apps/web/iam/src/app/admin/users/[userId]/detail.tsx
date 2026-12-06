import { Badge } from '@ta/ui/badge';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buildAdminUsersListPath, formatAdminUserDate } from '../list/utils';
import type { AdminUserRow } from '../row';

export type AdminUserDetailProps = {
  user: AdminUserRow;
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function AdminUserDetail({ user }: AdminUserDetailProps) {
  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-10">
      <p className="mb-6">
        <Link
          className="text-sm text-muted-foreground hover:text-foreground hover:underline"
          href={buildAdminUsersListPath()}
        >
          ← Users
        </Link>
      </p>
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1>
        <p className="mt-1 text-muted-foreground">{user.email}</p>
      </header>
      <dl className="max-w-2xl rounded-lg border border-border px-4">
        <DetailRow label="User id">
          <span className="font-mono text-xs break-all">{user.id}</span>
        </DetailRow>
        <DetailRow label="Role">
          <span className="font-mono text-sm">{user.role?.trim() || 'user'}</span>
        </DetailRow>
        <DetailRow label="Email verified">
          {user.emailVerified ? (
            <Badge variant="secondary">Verified</Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              Unverified
            </Badge>
          )}
        </DetailRow>
        <DetailRow label="Created">
          <time className="tabular-nums" dateTime={user.createdAt.toISOString()}>
            {formatAdminUserDate(user.createdAt)}
          </time>
        </DetailRow>
      </dl>
    </main>
  );
}
