'use client';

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
import { Input } from '@ta/ui/input';
import { Check, Copy } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiKeysInstructions } from '../instructions';

export type ApiKeysCreateSuccessDialogProps = {
  name: string;
  secret: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ApiKeysCreateSuccessDialog({
  name,
  secret,
  open,
  onOpenChange,
}: ApiKeysCreateSuccessDialogProps) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyResetTimeoutRef = useRef<number | null>(null);

  const clearCopyResetTimeout = useCallback(() => {
    if (copyResetTimeoutRef.current !== null) {
      window.clearTimeout(copyResetTimeoutRef.current);
      copyResetTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => clearCopyResetTimeout, [clearCopyResetTimeout]);

  useEffect(() => {
    if (!open) {
      clearCopyResetTimeout();
      setCopied(false);
    }
  }, [open, clearCopyResetTimeout]);

  const handleCopy = useCallback(async () => {
    let copiedOk = false;
    try {
      await navigator.clipboard.writeText(secret);
      copiedOk = true;
    } catch {
      const input = inputRef.current;
      if (input) {
        input.focus();
        input.select();
        try {
          copiedOk = document.execCommand('copy');
        } catch {
          copiedOk = false;
        }
      }
    }
    clearCopyResetTimeout();
    if (copiedOk) {
      setCopied(true);
      copyResetTimeoutRef.current = window.setTimeout(() => {
        copyResetTimeoutRef.current = null;
        setCopied(false);
      }, 2000);
    } else {
      setCopied(false);
    }
  }, [secret, clearCopyResetTimeout]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(90vh,40rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>
            Copy your API key now. You will not be able to see the full secret again after you close
            this dialog.
          </DialogDescription>
        </DialogHeader>
        <div className="min-w-0 space-y-4">
          <p className="text-sm font-medium text-destructive" role="status">
            Store this key in a secure place. It will not be shown again.
          </p>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              ref={inputRef}
              id="api-key-create-secret"
              readOnly
              value={secret}
              className="min-w-0 flex-1 font-mono text-xs"
              aria-label="API key secret"
              onFocus={(event) => event.currentTarget.select()}
            />
            <Button
              type="button"
              variant="outline"
              className="shrink-0"
              onClick={() => void handleCopy()}
            >
              {copied ? (
                <>
                  <Check className="size-4" aria-hidden />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden />
                  Copy key
                </>
              )}
            </Button>
          </div>
          <ApiKeysInstructions apiKeyForSnippets={secret} variant="active" />
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
