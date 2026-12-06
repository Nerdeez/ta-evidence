'use client';

import { Button } from '@ta/ui/button';
import { Input } from '@ta/ui/input';

import { type AdminUsersListPathQuery, buildAdminUsersListPath } from './utils';

export type AdminUsersSearchFormProps = {
  query: AdminUsersListPathQuery;
};

export function AdminUsersSearchForm({ query }: AdminUsersSearchFormProps) {
  return (
    <form action={buildAdminUsersListPath()} className="flex max-w-md gap-2" method="get">
      {query.sort !== undefined ? <input name="sort" type="hidden" value={query.sort} /> : null}
      {query.order !== undefined ? <input name="order" type="hidden" value={query.order} /> : null}
      {query.pageSize !== undefined ? (
        <input name="pageSize" type="hidden" value={query.pageSize} />
      ) : null}
      <Input
        aria-label="Search users by name or email"
        className="flex-1"
        defaultValue={query.q ?? ''}
        name="q"
        placeholder="Search by name or email"
        type="search"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
