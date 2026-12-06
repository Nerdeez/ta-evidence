'use client';

import { Button } from '@ta/ui/button';
import { Checkbox } from '@ta/ui/checkbox';
import { Field, FieldDescription, FieldGroup } from '@ta/ui/field';
import { Label } from '@ta/ui/label';
import { toast } from '@ta/ui/toast';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { ADMIN_USER_OPTIONAL_ROLES, type AdminUserOptionalRoleId } from './roles';
import { setUserRolesAction } from './roles.action';

const ROLES_UPDATED_TITLE = 'Roles updated';
const ROLES_UPDATED_DESCRIPTION = 'Permissions for this user were saved.';

export type AdminUserRolesFormProps = {
  userId: string;
  initialAdmin: boolean;
  initialDataManager: boolean;
};

type OptionalRoleState = Record<AdminUserOptionalRoleId, boolean>;

export function AdminUserRolesForm({
  userId,
  initialAdmin,
  initialDataManager,
}: AdminUserRolesFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [roles, setRoles] = useState<OptionalRoleState>({
    admin: initialAdmin,
    dataManager: initialDataManager,
  });

  function toggleRole(roleId: AdminUserOptionalRoleId, checked: boolean) {
    setRoles((current) => ({ ...current, [roleId]: checked }));
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setFormError(null);

        startTransition(async () => {
          const result = await setUserRolesAction(userId, {
            admin: roles.admin,
            dataManager: roles.dataManager,
          });

          if (!result.ok) {
            setFormError(result.error);
            return;
          }

          toast.add({
            type: 'success',
            title: ROLES_UPDATED_TITLE,
            description: ROLES_UPDATED_DESCRIPTION,
          });
          router.refresh();
        });
      }}
    >
      <FieldGroup>
        {ADMIN_USER_OPTIONAL_ROLES.map((role) => {
          const inputId = `user-role-${role.id}`;
          const checked = roles[role.id];
          return (
            <Field key={role.id} orientation="horizontal" className="items-start gap-3">
              <Checkbox
                id={inputId}
                checked={checked}
                disabled={isPending}
                onCheckedChange={(value) => toggleRole(role.id, value === true)}
              />
              <div className="space-y-1 leading-none">
                <Label htmlFor={inputId}>{role.label}</Label>
                <FieldDescription>{role.description}</FieldDescription>
              </div>
            </Field>
          );
        })}
      </FieldGroup>

      {formError ? (
        <p className="text-sm text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden />
            Saving…
          </>
        ) : (
          'Save roles'
        )}
      </Button>
    </form>
  );
}
