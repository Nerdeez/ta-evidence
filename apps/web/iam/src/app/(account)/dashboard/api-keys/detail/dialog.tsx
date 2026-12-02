'use client';

import { Badge } from '@ta/ui/badge';
import { Button } from '@ta/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@ta/ui/dialog';
import { useSyncExternalStore } from 'react';

import { ApiKeysInstructions } from '../instructions';
import { type DashboardApiKey, formatApiKeyDate, formatExpiry, formatLastUsed } from '../utils';

const subscribeNoop = () => () => {};

function useIsBrowser(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

function BrowserOnlyText({ format }: { format: () => string }) {
  const isBrowser = useIsBrowser();
  return isBrowser ? <span>{format()}</span> : null;
}

export type ApiKeysDetailDialogProps = {
  apiKey: DashboardApiKey | null;
  expired?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ApiKeysDetailDialog({
  apiKey,
  expired = false,
  open,
  onOpenChange,
}: ApiKeysDetailDialogProps) {
  if (!apiKey) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(90vh,40rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>{apiKey.name}</DialogTitle>
          <DialogDescription>
            API key details and integration examples. The full secret cannot be shown again after
            creation.
          </DialogDescription>
        </DialogHeader>
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2" data-slot="api-key-detail-summary">
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              {apiKey.maskedKey}
            </code>
            {expired ? (
              <Badge variant="outline" className="text-muted-foreground">
                Expired
              </Badge>
            ) : (
              <Badge variant="secondary">Active</Badge>
            )}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Created</dt>
            <dd>
              <BrowserOnlyText format={() => formatApiKeyDate(apiKey.createdAt)} />
            </dd>
            <dt className="text-muted-foreground">Last used</dt>
            <dd>
              <BrowserOnlyText format={() => formatLastUsed(apiKey.lastUsedAt)} />
            </dd>
            <dt className="text-muted-foreground">Expires</dt>
            <dd>
              <BrowserOnlyText format={() => formatExpiry(apiKey.expiresAt)} />
            </dd>
          </dl>
          <ApiKeysInstructions variant={expired ? 'expired' : 'active'} />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
