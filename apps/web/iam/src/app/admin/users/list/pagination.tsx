import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@ta/ui/pagination';

import {
  type AdminUsersListPathQuery,
  adminUsersListQueryWithoutPage,
  buildAdminUsersListPath,
} from './utils';

export type AdminUsersPaginationProps = {
  pageCount: number;
  total: number;
  query: AdminUsersListPathQuery;
};

export function AdminUsersPagination({ pageCount, total, query }: AdminUsersPaginationProps) {
  const showPager = total > 0 && pageCount > 1;
  if (!showPager) {
    return null;
  }

  const page = query.page ?? 1;
  const pathQuery = adminUsersListQueryWithoutPage(query);
  const onFirstPage = page <= 1;
  const onLastPage = page >= pageCount;

  return (
    <div className="flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Page {page} of {pageCount} ({total} users)
      </p>
      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            {onFirstPage ? (
              <PaginationPrevious disabled />
            ) : (
              <PaginationPrevious
                href={buildAdminUsersListPath({ page: page - 1, ...pathQuery })}
              />
            )}
          </PaginationItem>
          <PaginationItem>
            {onLastPage ? (
              <PaginationNext disabled />
            ) : (
              <PaginationNext href={buildAdminUsersListPath({ page: page + 1, ...pathQuery })} />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
