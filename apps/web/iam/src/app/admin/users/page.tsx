import { AdminUsersList } from './list/list';
import { AdminUsersPagination } from './list/pagination';
import { AdminUsersSearchForm } from './list/search-form';
import { loadAdminUsersList } from './list/server';

type AdminUsersPageProps = {
  searchParams: Promise<{
    page?: string | string[];
    pageSize?: string | string[];
    q?: string | string[];
  }>;
};

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const params = await searchParams;
  const { users, total, page, pageCount, pageSizeQuery, searchQuery } =
    await loadAdminUsersList(params);

  const listQuery = {
    ...(pageSizeQuery !== undefined ? { pageSize: pageSizeQuery } : {}),
    ...(searchQuery !== undefined ? { q: searchQuery } : {}),
  };

  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-10">
      <header className="mb-8 space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted-foreground">Browse IAM accounts and search by name or email.</p>
      </header>

      <div className="flex flex-col gap-6">
        <AdminUsersSearchForm
          key={searchQuery ?? ''}
          {...(searchQuery !== undefined ? { defaultQuery: searchQuery } : {})}
          {...(pageSizeQuery !== undefined ? { pageSize: pageSizeQuery } : {})}
        />
        <AdminUsersList users={users} {...(searchQuery !== undefined ? { searchQuery } : {})} />
        <AdminUsersPagination
          listQuery={listQuery}
          page={page}
          pageCount={pageCount}
          total={total}
        />
      </div>
    </main>
  );
}
