import { getAuthBaseUrl, requireSession } from '@ta/auth/next';

export default async function PortfoliosPage() {
  const iam = getAuthBaseUrl();
  await requireSession({
    loginPath: `${iam}/login`,
    verifyEmailPath: `${iam}/verify-email`,
  });

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">My Portfolios</h1>
      <p className="mt-2 text-muted-foreground">You don’t have any portfolios yet.</p>
    </main>
  );
}
