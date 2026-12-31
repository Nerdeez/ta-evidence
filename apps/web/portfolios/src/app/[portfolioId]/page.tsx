import Link from 'next/link';
import { notFound } from 'next/navigation';

import { PortfolioCreatedToast } from './portfolio-created-toast';
import { getPortfolioForUser } from './server';

type PortfolioPageProps = {
  params: Promise<{ portfolioId: string }>;
  searchParams: Promise<{ created?: string | string[] }>;
};

export default async function PortfolioPage({ params, searchParams }: PortfolioPageProps) {
  const { portfolioId } = await params;
  const portfolio = await getPortfolioForUser(portfolioId);
  if (!portfolio) {
    notFound();
  }

  const { created } = await searchParams;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-6 py-10">
      {created === '1' && <PortfolioCreatedToast />}
      <Link href="/" className="text-sm text-muted-foreground underline underline-offset-4">
        Back to My Portfolios
      </Link>
      <h1 className="wrap-anywhere text-2xl font-semibold tracking-tight">{portfolio.name}</h1>
      <section
        aria-labelledby="holdings-heading"
        className="space-y-2 rounded-xl border bg-card p-5"
      >
        <h2 id="holdings-heading" className="font-medium">
          Holdings
        </h2>
        <p className="text-muted-foreground">No holdings yet.</p>
      </section>
    </main>
  );
}
