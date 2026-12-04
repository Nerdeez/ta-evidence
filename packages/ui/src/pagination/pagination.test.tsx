import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from './pagination.js';

describe('Pagination', () => {
  it('renders previous and next controls', async () => {
    const screen = await render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="/users?page=1" />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="/users?page=3" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );

    await expect
      .element(screen.getByRole('navigation', { name: 'pagination' }))
      .toBeInTheDocument();
    await expect
      .element(screen.getByRole('link', { name: 'Go to previous page' }))
      .toHaveAttribute('href', '/users?page=1');
    await expect
      .element(screen.getByRole('link', { name: 'Go to next page' }))
      .toHaveAttribute('href', '/users?page=3');
  });

  it('merges aria-label onto a custom link render', async () => {
    const screen = await render(
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationNext render={<a href="/users?page=2" />} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>,
    );

    await expect
      .element(screen.getByRole('link', { name: 'Go to next page' }))
      .toHaveAttribute('href', '/users?page=2');
  });
});
