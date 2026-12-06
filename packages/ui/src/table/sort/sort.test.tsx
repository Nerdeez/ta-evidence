import { describe, expect, it } from 'vitest';

import {
  defaultTableSortOrder,
  parseTableSortOrder,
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