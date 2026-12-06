import Link from 'next/link';

import { buildAdminUsersListPath } from '../list/utils';

export default function AdminUserNotFound() {
  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">User not found</h1>
      <p className="mt-2 text-muted-foreground">No account matches this id.</p>
      <p className="mt-6">
        <Link className="text-sm font-medium hover:underline" href={buildAdminUsersListPath()}>
          Back to users
        </Link>
      </p>
    </main>
  );
}
