import { Suspense } from 'react';
import { readDb } from '@/lib/store';
import { DestinationsBrowser } from '@/components/listings/DestinationsBrowser';
import { SkeletonCard } from '@/components/ui/SkeletonCard';

export const dynamic = 'force-dynamic';

export default async function DestinationsPage() {
  const db = await readDb();

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
            North • South • East • Central • West
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Explore Destinations Across India
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Handpicked hill stations, coastal towns, desert forts, sacred river islands, and hidden valleys ready for your next journey.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          }
        >
          <DestinationsBrowser destinations={db.destinations} />
        </Suspense>
      </div>
    </div>
  );
}
