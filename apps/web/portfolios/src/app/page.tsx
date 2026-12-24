import { Badge } from '@ta/ui/badge';

import { CreatePortfolioForm } from './create/create.form';
import { listMyPortfolios } from './server';

export default async function PortfoliosPage() {
  const portfolios = await listMyPortfolios();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">My Portfolios</h1>
      <CreatePortfolioForm />
      {portfolios.length === 0 ? (
        <p className="text-muted-foreground">You don’t have any portfolios yet.</p>
      ) : (
        <ul aria-label="My portfolios" className="divide-y rounded-xl border bg-card">
          {portfolios.map(({ id, name, role, visibility }) => (
            <li key={id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <h2 className="wrap-anywhere font-medium">{name}</h2>
                <p className="text-sm text-muted-foreground capitalize">{role}</p>
              </div>
              <Badge variant="secondary" className="capitalize">
                {visibility}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
