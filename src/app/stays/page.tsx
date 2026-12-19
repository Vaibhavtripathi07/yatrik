import { readDb } from '@/lib/store';
import { StaysBrowser } from '@/components/listings/StaysBrowser';

export const dynamic = 'force-dynamic';

export default async function StaysPage() {
  const db = await readDb();
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
            Verified Accommodations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Hotels, Hostels, Homestays & Camps
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Every property is reviewed for cleanliness, warmth, safety, and local charm across India.
          </p>
        </div>
        <StaysBrowser stays={db.accommodations} />
      </div>
    </div>
  );
}
