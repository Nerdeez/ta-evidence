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

const disabledPagerClass = 'pointer-events-none opacity-50';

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
              <PaginationPrevious aria-disabled className={disabledPagerClass} tabIndex={-1} />
            ) : (
              <PaginationPrevious href={buildAdminUsersListPath(page - 1, pageSizeQuery)} />
            )}
          </PaginationItem>
          <PaginationItem>
            {onLastPage ? (
              <PaginationNext aria-disabled className={disabledPagerClass} tabIndex={-1} />
            ) : (
              <PaginationNext href={buildAdminUsersListPath(page + 1, pageSizeQuery)} />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
