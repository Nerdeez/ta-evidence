'use client';

import { Button } from '@ta/ui/button';
import { Loader2, VenetianMask } from 'lucide-react';
import { useState, useTransition } from 'react';

import { impersonateUserAction } from './impersonate.action';

export type ImpersonateUserFormProps = {
  userId: string;
};

export function ImpersonateUserForm({ userId }: ImpersonateUserFormProps) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        setFormError(null);

        startTransition(async () => {
          const result = await impersonateUserAction(userId);
          if (result?.ok === false) {
            setFormError(result.error);
          }
        });
      }}
    >
      {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden />
            Starting…
          </>
        ) : (
          <>
            <VenetianMask aria-hidden />
            Impersonate user
          </>
        )}
      </Button>
    </form>
  );
}
