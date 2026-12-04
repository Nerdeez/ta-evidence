import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@ta/ui/pagination';
import Link from 'next/link';

export type AdminUsersPaginationProps = {
  page: number;
  pageCount: number;
  total: number;
};

function pageHref(page: number): string {
  if (page <= 1) {
    return '/admin/users';
  }
  return `/admin/users?page=${page}`;
}

const disabledPagerClass = 'pointer-events-none opacity-50';

export function AdminUsersPagination({ page, pageCount, total }: AdminUsersPaginationProps) {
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
              <PaginationPrevious render={<Link href={pageHref(page - 1)} scroll={false} />} />
            )}
          </PaginationItem>
          <PaginationItem>
            {onLastPage ? (
              <PaginationNext aria-disabled className={disabledPagerClass} tabIndex={-1} />
            ) : (
              <PaginationNext render={<Link href={pageHref(page + 1)} scroll={false} />} />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
