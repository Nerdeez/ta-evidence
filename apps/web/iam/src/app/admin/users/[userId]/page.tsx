import { getServerSession } from '@ta/auth/next';
import { notFound } from 'next/navigation';
import { AdminUserDetail } from './detail';
import { loadAdminUserById } from './server';

type AdminUserPageProps = {
  params: Promise<{ userId: string }>;
};

export default async function AdminUserPage({ params }: AdminUserPageProps) {
  const session = await getServerSession();
  if (!session) {
    notFound();
  }

  const { userId } = await params;
  const user = await loadAdminUserById(userId);
  if (!user) {
    notFound();
  }
  return <AdminUserDetail user={user} viewerId={session.user.id} />;
}
