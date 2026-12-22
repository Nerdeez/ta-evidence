'use client';

import { Avatar, AvatarFallback } from '@ta/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@ta/ui/dropdown-menu';
import { toast } from '@ta/ui/toast';
import { createAuthClient } from 'better-auth/react';
import { KeyRound, LogOut, Terminal } from 'lucide-react';
import { useRouter } from 'next/navigation.js';
import { useMemo, useTransition } from 'react';

const SIGN_OUT_ERROR_MESSAGE = 'Could not sign out. Please try again.';

function notifySignOutError() {
  toast.add({
    type: 'error',
    title: 'Sign-out failed',
    description: SIGN_OUT_ERROR_MESSAGE,
  });
}

export type MenuProps = {
  /** Public origin of `@ta/web-iam` (account links such as change password). */
  authBaseUrl: string;
  /**
   * Origin used for Better Auth client HTTP calls. Defaults to `authBaseUrl`.
   * Satellite apps that mount `/api/auth/*` should pass their own public origin.
   */
  authClientBaseUrl?: string;
  label: string;
  initials: string;
  email?: string | undefined;
  /** Absolute URL to open after a successful sign-out. */
  redirect: string;
  /** Absolute URL for the change-password menu item. */
  changePasswordUrl: string;
};

export function Menu({
  authBaseUrl,
  authClientBaseUrl,
  label,
  initials,
  email,
  redirect,
  changePasswordUrl,
}: MenuProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const resolvedAuthClientBase = authClientBaseUrl ?? authBaseUrl;
  const authClient = useMemo(
    () => createAuthClient({ baseURL: resolvedAuthClientBase }),
    [resolvedAuthClientBase],
  );

  const goToAccountPage = (url: string) => {
    const target = new URL(url, window.location.origin);
    if (target.origin === window.location.origin) {
      router.push(`${target.pathname}${target.search}${target.hash}`);
      return;
    }
    window.location.assign(target.toString());
  };

  const handleSignOut = () => {
    if (isPending) return;

    startTransition(async () => {
      try {
        await authClient.signOut({
          fetchOptions: {
            credentials: 'include',
            onSuccess: () => {
              window.location.assign(redirect);
            },
            onError: () => {
              notifySignOutError();
            },
          },
        });
      } catch {
        notifySignOutError();
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={label}
        title={label}
        disabled={isPending}
        className="rounded-full border-0 bg-transparent p-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Avatar className="size-8">
          <AvatarFallback className="text-[0.65rem] font-semibold tracking-wide">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col gap-0.5">
              <span className="truncate font-medium leading-none">{label}</span>
              {email ? (
                <span className="truncate text-xs text-muted-foreground">{email}</span>
              ) : null}
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isPending}
          onClick={() => goToAccountPage(`${authBaseUrl}/dashboard`)}
        >
          <Terminal className="size-4" aria-hidden />
          API keys
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isPending} onClick={() => goToAccountPage(changePasswordUrl)}>
          <KeyRound className="size-4" aria-hidden />
          Change password
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" disabled={isPending} onClick={handleSignOut}>
          <LogOut className="size-4" aria-hidden />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
