import { mergeProps } from '@base-ui/react/merge-props';
import type { VariantProps } from 'class-variance-authority';
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from 'lucide-react';
import type * as React from 'react';
import { cloneElement, isValidElement } from 'react';
import { cn } from '#utils';
import { buttonVariants } from '../button/button.js';

function Pagination({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  );
}

function PaginationContent({ className, ...props }: React.ComponentProps<'ul'>) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<'li'>) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
  /** Renders a non-interactive `role="link"` with `aria-disabled`; `href` and `render` are ignored. */
  disabled?: boolean;
  render?: React.ReactElement;
  children?: React.ReactNode;
} & React.ComponentProps<'a'> &
  Pick<VariantProps<typeof buttonVariants>, 'size'>;

function PaginationLink({
  className,
  isActive,
  disabled,
  size = 'icon',
  render,
  children,
  href,
  ...props
}: PaginationLinkProps) {
  const linkProps: React.ComponentProps<'a'> & Record<string, unknown> = {
    ...props,
    ...(href != null && !disabled ? { href } : {}),
    ...(isActive ? { 'aria-current': 'page' as const } : {}),
    'data-slot': 'pagination-link',
    ...(isActive ? { 'data-active': true } : {}),
    className: cn(
      buttonVariants({
        variant: isActive ? 'outline' : 'ghost',
        size,
        className,
      }),
      disabled && 'pointer-events-none opacity-50',
    ),
  };

  if (disabled) {
    return (
      <a {...linkProps} role="link" aria-disabled="true" data-disabled="">
        {children}
      </a>
    );
  }

  if (render && isValidElement(render)) {
    return cloneElement(
      render,
      mergeProps(linkProps, render.props as Record<string, unknown>),
      children,
    );
  }

  const Tag = href != null ? 'a' : 'span';
  return <Tag {...linkProps}>{children}</Tag>;
}

function PaginationPrevious({
  className,
  text = 'Previous',
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      {...props}
      aria-label="Go to previous page"
      size="default"
      className={cn('pl-1.5!', className)}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  text = 'Next',
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      {...props}
      aria-label="Go to next page"
      size="default"
      className={cn('pr-1.5!', className)}
    >
      <span className="hidden sm:block">{text}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  );
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn('flex size-8 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
