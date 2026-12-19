import { readDb } from '@/lib/store';
import { AdventuresBrowser } from '@/components/listings/AdventuresBrowser';

export const dynamic = 'force-dynamic';

export default async function AdventuresPage() {
  const db = await readDb();

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-dark mb-2">
            Certified Thrills
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Adventure Activities Across India
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Book paragliding, white-water rafting, scuba diving, bungee jumping, safaris, and mountain treks with vetted experts.
          </p>
        </div>
        <AdventuresBrowser adventures={db.adventures} />
      </div>
    </div>
  );
}
