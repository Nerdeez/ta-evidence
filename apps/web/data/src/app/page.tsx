import { requireDataAppAccess } from '@ta/auth/next';

export default async function DataDashboardPage() {
  await requireDataAppAccess();

  return (
    <main className="mx-auto max-w-7xl flex-1 px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Data dashboard</h1>
      <p className="mt-2 max-w-prose text-muted-foreground">
        Q10 uploads and ingest workflows will live here. This release is a placeholder while the
        data portal is scaffolded.
      </p>
    </main>
  );
}
