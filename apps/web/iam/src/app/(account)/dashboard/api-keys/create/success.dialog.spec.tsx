import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { formatApiKeyEnvLine } from '../utils';
import { ApiKeysCreateSuccessDialog } from './success.dialog';

const sampleSecret = 'ta-test-secret-full-value-12345';
const sampleName = 'Production';

describe('ApiKeysCreateSuccessDialog', () => {
  it('shows the secret, copy control, and integration snippets', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    const screen = await render(
      <ApiKeysCreateSuccessDialog
        name={sampleName}
        secret={sampleSecret}
        open
        onOpenChange={() => {}}
      />,
    );

    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await expect.element(screen.getByRole('heading', { name: sampleName, level: 2 })).toBeVisible();
    await expect
      .element(screen.getByRole('textbox', { name: 'API key secret' }))
      .toHaveValue(sampleSecret);
    await expect.element(screen.getByRole('button', { name: 'Copy key' })).toBeVisible();
    await expect.element(screen.getByText(formatApiKeyEnvLine(sampleSecret))).toBeVisible();
    await expect.element(screen.getByText(/\/v1\/security/)).toBeVisible();
    await expect
      .element(screen.getByText('Store this key in a secure place. It will not be shown again.'))
      .toBeVisible();

    vi.unstubAllGlobals();
  });

  it('copies the secret when Copy key is clicked', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    const screen = await render(
      <ApiKeysCreateSuccessDialog
        name={sampleName}
        secret={sampleSecret}
        open
        onOpenChange={() => {}}
      />,
    );

    await screen.getByRole('button', { name: 'Copy key' }).click();
    await expect.poll(() => writeText).toHaveBeenCalledWith(sampleSecret);
    await expect.element(screen.getByRole('button', { name: 'Copied' })).toBeVisible();

    vi.unstubAllGlobals();
  });
});
