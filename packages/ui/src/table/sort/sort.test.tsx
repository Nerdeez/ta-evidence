import type { ComponentProps } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  defaultTableSortOrder,
  parseTableSortOrder,
  TableSortHeaderLink,
  tableColumnAriaSort,
  tableSortOrder,
  toggleTableSortOrder,
} from './sort.js';

describe('tableColumnAriaSort', () => {
  it('maps URL order to aria-sort', () => {
    expect(tableColumnAriaSort()).toBe('none');
    expect(tableColumnAriaSort(tableSortOrder.asc)).toBe('ascending');
    expect(tableColumnAriaSort(tableSortOrder.desc)).toBe('descending');
  });
});

describe('tableSortOrder helpers', () => {
  it('toggles order', () => {
    expect(toggleTableSortOrder(tableSortOrder.asc)).toBe(tableSortOrder.desc);
    expect(toggleTableSortOrder(tableSortOrder.desc)).toBe(tableSortOrder.asc);
  });

  it('parses query values', () => {
    expect(parseTableSortOrder('asc')).toBe(tableSortOrder.asc);
    expect(parseTableSortOrder('desc')).toBe(tableSortOrder.desc);
    expect(parseTableSortOrder(undefined)).toBe(defaultTableSortOrder);
  });
});

function RouterLink(props: ComponentProps<'a'>) {
  return <a data-router-link="" {...props} />;
}

describe('TableSortHeaderLink', () => {
  it('renders an anchor with href and screen reader hint', async () => {
    const screen = await render(
      <TableSortHeaderLink href="/users?sort=created&order=asc" screenReaderHint="Sort oldest">
        Created
      </TableSortHeaderLink>,
    );

    await expect
      .element(screen.getByRole('link', { name: 'Created Sort oldest' }))
      .toHaveAttribute('href', '/users?sort=created&order=asc');
  });

  it('merges link props onto a custom render element', async () => {
    const screen = await render(
      <TableSortHeaderLink
        href="/users?sort=created&order=asc"
        order={tableSortOrder.desc}
        render={<RouterLink />}
      >
        Created
      </TableSortHeaderLink>,
    );

    const link = screen.getByRole('link', { name: 'Created' });
    await expect.element(link).toHaveAttribute('href', '/users?sort=created&order=asc');
    await expect.element(link).toHaveAttribute('data-router-link', '');
  });
});
