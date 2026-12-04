import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@ta/ui/pagination';

import { buildAdminUsersListPath } from './utils';

export type AdminUsersPaginationProps = {
  page: number;
  pageCount: number;
  total: number;
  pageSizeQuery?: number;
};

export function AdminUsersPagination({
  page,
  pageCount,
  total,
  pageSizeQuery,
}: AdminUsersPaginationProps) {
  const showPager = total > 0 && pageCount > 1;
  if (!showPager) {
    return null;
  }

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
              <PaginationPrevious href={buildAdminUsersListPath(page - 1, pageSizeQuery)} />
            )}
          </PaginationItem>
          <PaginationItem>
            {onLastPage ? (
              <PaginationNext disabled />
            ) : (
              <PaginationNext href={buildAdminUsersListPath(page + 1, pageSizeQuery)} />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
