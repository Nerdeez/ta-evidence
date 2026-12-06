import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '#utils';

/** URL `order` query values for server-driven table column sorting. */
export const tableSortOrder = {
  asc: 'asc',
  desc: 'desc',
} as const;

export type TableSortOrder = (typeof tableSortOrder)[keyof typeof tableSortOrder];

export const defaultTableSortOrder: TableSortOrder = tableSortOrder.desc;

export function toggleTableSortOrder(order: TableSortOrder): TableSortOrder {
  return order === tableSortOrder.asc ? tableSortOrder.desc : tableSortOrder.asc;
}

export function parseTableSortOrder(raw: string | undefined): TableSortOrder {
  return raw === tableSortOrder.asc ? tableSortOrder.asc : tableSortOrder.desc;
}

export type TableSortOrderIndicatorProps = {
  /** Active sort direction from the URL; omitted when the column is not sorted. */
  order?: TableSortOrder;
  className?: string;
} & Omit<ComponentProps<'span'>, 'children'>;

/**
 * Chevron shown beside a sortable column header when `order` is present in the URL.
 */
export function TableSortOrderIndicator({
  order,
  className,
  ...props
}: TableSortOrderIndicatorProps) {
  if (order === undefined) {
    return null;
  }

  const Icon = order === tableSortOrder.asc ? ChevronUpIcon : ChevronDownIcon;

  return (
    <span className={cn('inline-flex shrink-0', className)} {...props}>
      <Icon aria-hidden className="size-4 text-muted-foreground" />
    </span>
  );
}

/** Maps URL `order` to `aria-sort` for {@link TableHead}. */
export function tableColumnAriaSort(order?: TableSortOrder): 'ascending' | 'descending' | 'none' {
  if (order === tableSortOrder.asc) {
    return 'ascending';
  }
  if (order === tableSortOrder.desc) {
    return 'descending';
  }
  return 'none';
}

export type TableSortHeaderLinkProps = {
  children: ReactNode;
  href: string;
  /** Present when this column is the active sort (`order` query param). */
  order?: TableSortOrder;
  /** Extra description for screen readers (sort direction, toggle hint). */
  screenReaderHint?: string;
  className?: string;
} & Omit<ComponentProps<'a'>, 'children' | 'href' | 'className'>;

/**
 * Sortable column label: GET link + chevron indicator (same pattern as pagination links).
 * The app builds `href` (query params, pagination, search) and passes `order` when active.
 */
export function TableSortHeaderLink({
  children,
  href,
  order,
  screenReaderHint,
  className,
  ...anchorProps
}: TableSortHeaderLinkProps) {
  return (
    <a
      className={cn(
        'inline-flex items-center gap-1 font-medium text-foreground hover:underline',
        className,
      )}
      href={href}
      {...anchorProps}
    >
      {children}
      <TableSortOrderIndicator {...(order !== undefined ? { order } : {})} />
      {screenReaderHint ? <span className="sr-only">{screenReaderHint}</span> : null}
    </a>
  );
}