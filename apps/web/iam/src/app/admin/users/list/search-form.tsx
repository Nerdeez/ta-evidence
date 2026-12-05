'use client';

import { Button } from '@ta/ui/button';
import { Input } from '@ta/ui/input';

import { buildAdminUsersListPath } from './utils';

export type AdminUsersSearchFormProps = {
  defaultQuery?: string;
  pageSize?: number;
};

export function AdminUsersSearchForm({ defaultQuery, pageSize }: AdminUsersSearchFormProps) {
  return (
    <form action={buildAdminUsersListPath()} className="flex max-w-md gap-2" method="get">
      {pageSize !== undefined ? <input name="pageSize" type="hidden" value={pageSize} /> : null}
      <Input
        aria-label="Search users by name or email"
        className="flex-1"
        defaultValue={defaultQuery ?? ''}
        name="q"
        placeholder="Search by name or email"
        type="search"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
