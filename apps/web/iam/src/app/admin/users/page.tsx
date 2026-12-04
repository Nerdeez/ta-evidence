import { AdminUsersList } from './list/list';
import { AdminUsersPagination } from './list/pagination';
import { loadAdminUsersList } from './list/server';

type AdminUsersPageProps = {
  searchParams: Promise<{ page?: string | string[]; pageSize?: string | string[] }>;
};

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const params = await searchParams;
  const { users, total, page, pageCount, pageSizeQuery } = await loadAdminUsersList(params);

  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-10">
      <header className="mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted-foreground">
          Browse IAM accounts. User actions and search will be added in follow-up work.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <AdminUsersList users={users} />
        <AdminUsersPagination
          page={page}
          pageCount={pageCount}
          total={total}
          {...(pageSizeQuery !== undefined ? { pageSizeQuery } : {})}
        />
      </div>
    </main>
  );
}
