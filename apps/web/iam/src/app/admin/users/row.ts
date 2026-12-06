/** View model shared by the admin users list and user detail pages. */
export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  emailVerified: boolean;
  createdAt: Date;
};

export function toAdminUserRow(source: {
  id: string;
  name: string;
  email: string;
  role?: string | null | undefined;
  emailVerified: boolean;
  createdAt: Date | string;
}): AdminUserRow {
  const createdAt =
    source.createdAt instanceof Date ? source.createdAt : new Date(source.createdAt);
  return {
    id: source.id,
    name: source.name,
    email: source.email,
    role: source.role ?? null,
    emailVerified: source.emailVerified,
    createdAt,
  };
}
