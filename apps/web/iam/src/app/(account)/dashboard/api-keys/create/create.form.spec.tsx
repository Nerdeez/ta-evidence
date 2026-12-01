import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { activeApiKeyLimitMessage } from '../utils';
import { ApiKeysCreateForm } from './create.form';

describe('ApiKeysCreateForm', () => {
  it('keeps Create key disabled until the name is valid', async () => {
    const screen = await render(<ApiKeysCreateForm maxActiveKeys={5} activeKeyCount={0} />);

    const submit = screen.getByRole('button', { name: 'Create key' });
    await expect.element(submit).toBeDisabled();

    await screen.getByRole('textbox', { name: 'Key name' }).fill('Production');
    await expect.element(submit).toBeEnabled();
  });

  it('disables the form and shows a warning at the active key limit', async () => {
    const screen = await render(<ApiKeysCreateForm maxActiveKeys={3} activeKeyCount={3} />);

    await expect.element(screen.getByRole('button', { name: 'Create key' })).toBeDisabled();
    await expect
      .element(screen.getByRole('textbox', { name: 'Key name' }))
      .toBeDisabled();
    await expect.element(screen.getByText(activeApiKeyLimitMessage(3))).toBeVisible();
  });
});
