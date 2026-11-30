import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

describe('Select', () => {
  it('opens the listbox and selects an option', async () => {
    const screen = await render(
      <Select defaultValue="never">
        <SelectTrigger aria-label="Expiration">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="never">Never</SelectItem>
          <SelectItem value="30d">30 days</SelectItem>
        </SelectContent>
      </Select>,
    );

    const combobox = screen.getByRole('combobox', { name: 'Expiration' });
    await expect.element(combobox).toBeVisible();

    await combobox.click();
    await expect.element(screen.getByRole('listbox')).toBeVisible();
    await expect
      .element(screen.getByRole('option', { name: 'Never', selected: true }))
      .toBeVisible();
    await expect.element(screen.getByRole('option', { name: '30 days' })).toBeVisible();

    await screen.getByRole('option', { name: '30 days' }).click();
    await expect.poll(() => screen.getByRole('listbox').query()).toBeNull();

    await combobox.click();
    await expect
      .element(screen.getByRole('option', { name: '30 days', selected: true }))
      .toBeVisible();
  });
});
