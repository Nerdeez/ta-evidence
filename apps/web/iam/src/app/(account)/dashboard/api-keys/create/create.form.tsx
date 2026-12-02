'use client';

import { Button } from '@ta/ui/button';
import { Field, FieldError, FieldGroup, FieldLabel } from '@ta/ui/field';
import { Input } from '@ta/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ta/ui/select';
import { toast } from '@ta/ui/toast';
import { useForm } from '@tanstack/react-form';
import { Loader2, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { activeApiKeyLimitMessage } from '../utils';
import { createApiKeyAction } from './create.action';
import {
  API_KEY_EXPIRATION_OPTIONS,
  type CreateApiKeyValues,
  createApiKeySchema,
  isApiKeyExpirationPreset,
} from './create.schema';
import { ApiKeysCreateSuccessDialog } from './success.dialog';

export type ApiKeysCreateFormProps = {
  maxActiveKeys: number;
  activeKeyCount: number;
};

export function ApiKeysCreateForm({ maxActiveKeys, activeKeyCount }: ApiKeysCreateFormProps) {
  const atActiveKeyLimit = activeKeyCount >= maxActiveKeys;
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [createSuccess, setCreateSuccess] = useState<{ name: string; secret: string } | null>(null);

  const defaultValues: CreateApiKeyValues = {
    name: '',
    expiration: 'never',
  };

  const form = useForm({
    defaultValues,
    validators: {
      onMount: createApiKeySchema,
      onChange: createApiKeySchema,
      onSubmit: createApiKeySchema,
    },
    onSubmit: ({ value }) => {
      startTransition(async () => {
        let result: Awaited<ReturnType<typeof createApiKeyAction>>;
        try {
          result = await createApiKeyAction(value);
        } catch {
          result = { ok: false, error: 'Something went wrong.' };
        }
        if (!result.ok) {
          toast.add({ type: 'error', title: result.error });
          return;
        }
        form.reset();
        setCreateSuccess({ name: result.name, secret: result.secret });
        router.refresh();
      });
    },
  });

  return (
    <section aria-labelledby="create-api-key-heading" className="space-y-3">
      <ApiKeysCreateSuccessDialog
        name={createSuccess?.name ?? ''}
        secret={createSuccess?.secret ?? ''}
        open={createSuccess !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCreateSuccess(null);
          }
        }}
      />
      <h2 id="create-api-key-heading" className="sr-only">
        Create API key
      </h2>
      <form
        id="create-api-key-form"
        onSubmit={(event) => {
          event.preventDefault();
          form.handleSubmit();
        }}
      >
        <fieldset disabled={atActiveKeyLimit || isPending} className="min-w-0 border-0 p-0 m-0">
          <FieldGroup className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            <form.Field
              name="name"
              children={(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid} className="min-w-0 flex-1 sm:min-w-[12rem]">
                    <FieldLabel htmlFor="api-key-create-name">Key name</FieldLabel>
                    <Input
                      id="api-key-create-name"
                      name={field.name}
                      type="text"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) => field.handleChange(event.target.value)}
                      autoComplete="off"
                      aria-invalid={isInvalid}
                      placeholder="Production"
                    />
                    {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                  </Field>
                );
              }}
            />
            <form.Field
              name="expiration"
              children={(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
                return (
                  <Field data-invalid={isInvalid} className="w-full sm:w-auto sm:min-w-[10.5rem]">
                    <FieldLabel htmlFor="api-key-create-expiration">Expiration</FieldLabel>
                    <Select
                      value={field.state.value}
                      onValueChange={(value) => {
                        if (value && isApiKeyExpirationPreset(value)) {
                          field.handleChange(value);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="api-key-create-expiration"
                        className="w-full"
                        aria-invalid={isInvalid}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {API_KEY_EXPIRATION_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isInvalid ? <FieldError errors={field.state.meta.errors} /> : null}
                  </Field>
                );
              }}
            />
            <form.Subscribe selector={(state) => state.canSubmit}>
              {(canSubmit) => (
                <Button
                  type="submit"
                  form="create-api-key-form"
                  className="w-full shrink-0 sm:w-auto"
                  disabled={!canSubmit || atActiveKeyLimit || isPending}
                >
                  {isPending ? (
                    <>
                      <Loader2 aria-hidden className="size-4 animate-spin" />
                      Creating…
                    </>
                  ) : (
                    <>
                      <Plus className="size-4" aria-hidden />
                      Create key
                    </>
                  )}
                </Button>
              )}
            </form.Subscribe>
          </FieldGroup>
        </fieldset>
      </form>
      {atActiveKeyLimit ? (
        <p className="text-sm text-destructive" role="alert">
          {activeApiKeyLimitMessage(maxActiveKeys)}
        </p>
      ) : null}
    </section>
  );
}
