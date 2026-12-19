import { readDb } from '@/lib/store';
import { RentalsBrowser } from '@/components/listings/RentalsBrowser';

export const dynamic = 'force-dynamic';

export default async function RentalsPage() {
  const db = await readDb();
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
            Freedom On Wheels
          </p>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Bike, Scooter, Car & SUV Rentals
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Well-maintained rides with sanitized helmets, 24/7 roadside assistance, and transparent daily pricing.
          </p>
        </div>
        <RentalsBrowser vehicles={db.vehicles} />
      </div>
    </div>
  );
}
