import { Badge } from '@ta/ui/badge';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { buildAdminUsersListPath, formatAdminUserDate } from '../list/utils';
import type { AdminUserRow } from '../row';
import { canImpersonateUser, ImpersonateUserForm } from './impersonate';
import { AdminUserRolesForm, formatRolesDisplay, optionalRoleSelection } from './roles';

export type AdminUserDetailProps = {
  user: AdminUserRow;
  viewerId: string;
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function AdminUserDetail({ user, viewerId }: AdminUserDetailProps) {
  const roleSelection = optionalRoleSelection(user.role);
  const showImpersonate = canImpersonateUser(viewerId, user);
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
        <DetailRow label="Roles">
          <span className="font-mono text-sm">{formatRolesDisplay(user.role)}</span>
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

      <section className="mt-10 max-w-2xl space-y-4" aria-labelledby="admin-user-roles-heading">
        <div>
          <h2 className="text-lg font-semibold tracking-tight" id="admin-user-roles-heading">
            Permissions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Every account includes the base <span className="font-mono">user</span> role. Grant
            optional roles below.
          </p>
        </div>
        <AdminUserRolesForm
          initialAdmin={roleSelection.admin}
          initialDataManager={roleSelection.dataManager}
          userId={user.id}
        />
      </section>

      {showImpersonate ? (
        <section
          className="mt-10 max-w-2xl space-y-4"
          aria-labelledby="admin-user-impersonate-heading"
        >
          <div>
            <h2
              className="text-lg font-semibold tracking-tight"
              id="admin-user-impersonate-heading"
            >
              Impersonation
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Open the dashboard and account pages as this user. Admin accounts cannot be
              impersonated.
            </p>
          </div>
          <ImpersonateUserForm userId={user.id} />
        </section>
      ) : null}
    </main>
  );
}
