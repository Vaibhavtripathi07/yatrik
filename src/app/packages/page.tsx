import { readDb } from '@/lib/store';
import { PackagesBrowser } from '@/components/listings/PackagesBrowser';

export const dynamic = 'force-dynamic';

export default async function PackagesPage() {
  const db = await readDb();
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
            All-Inclusive Journeys
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Curated Travel Packages
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            End-to-end stays, local guides, transport, and iconic experiences crafted for weekends, couples, families, and groups.
          </p>
        </div>
        <PackagesBrowser packages={db.packages} />
      </div>
    </div>
  );
}
