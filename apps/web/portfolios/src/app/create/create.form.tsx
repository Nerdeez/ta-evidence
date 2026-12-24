'use client';

import { Button } from '@ta/ui/button';
import { Input } from '@ta/ui/input';
import { Label } from '@ta/ui/label';
import { useActionState } from 'react';

import { createPortfolioAction } from './create.action';

export function CreatePortfolioForm() {
  const [state, action, pending] = useActionState(createPortfolioAction, null);

  return (
    <form action={action} className="space-y-3 rounded-xl border bg-card p-5">
      <Label htmlFor="portfolio-name">Portfolio name</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="portfolio-name"
          name="name"
          placeholder="e.g. Long-term investments"
          required
          maxLength={100}
          defaultValue={state?.name ?? ''}
          readOnly={pending}
          aria-describedby="portfolio-hint"
        />
        <Button type="submit" disabled={pending}>
          {pending ? 'Creating…' : 'Create portfolio'}
        </Button>
      </div>
      <p id="portfolio-hint" className="text-sm text-muted-foreground">
        New portfolios are private. Only you can see them.
      </p>
      {state && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  );
}
