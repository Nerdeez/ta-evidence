import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import type { DashboardApiKey } from '../utils';
import { API_KEY_PLACEHOLDER } from '../utils';
import { ApiKeysDetailDialog } from './dialog';

const sampleKey: DashboardApiKey = {
  id: 'key_active',
  name: 'Production',
  maskedKey: 'ta-gRf*****',
  createdAt: new Date('2025-06-01T12:00:00.000Z'),
  lastUsedAt: null,
  expiresAt: null,
};

describe('ApiKeysDetailDialog', () => {
  it('shows masked key, metadata labels, and placeholder quick-start when open', async () => {
    const screen = await render(
      <ApiKeysDetailDialog apiKey={sampleKey} expired={false} open onOpenChange={() => {}} />,
    );

    await expect.element(screen.getByRole('dialog')).toBeVisible();
    await expect
      .element(screen.getByRole('heading', { name: 'Production', level: 2 }))
      .toBeVisible();
    await expect.element(screen.getByText('ta-gRf*****')).toBeVisible();
    await expect.element(screen.getByText('Environment variable')).toBeVisible();
    await expect.element(screen.getByText('Example request')).toBeVisible();
    await expect.element(screen.getByText(API_KEY_PLACEHOLDER, { exact: true })).toBeVisible();
    await expect.element(screen.getByText(/\/v1\/security/)).toBeVisible();
  });

  it('shows expired guidance for expired keys', async () => {
    const screen = await render(
      <ApiKeysDetailDialog apiKey={sampleKey} expired open onOpenChange={() => {}} />,
    );

    await expect
      .element(screen.getByText('This key has expired and no longer authenticates API requests.'))
      .toBeVisible();
    await expect.element(screen.getByText('Expired', { exact: true })).toBeVisible();
  });
});
