import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, FileText, Fuel, Gauge, MapPin, Shield, Users } from 'lucide-react';
import { readDb } from '@/lib/store';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { BookingWidget } from '@/components/ui/BookingWidget';
import { ReviewsSection } from '@/components/ui/ReviewsSection';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function VehicleDetailPage({ params }: { params: { slug: string } }) {
  const db = await readDb();
  const vehicle = db.vehicles.find((v) => v.slug === params.slug);
  if (!vehicle) notFound();

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between">
          <Link href="/rentals" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to Rentals
          </Link>
          <WishlistButton
            itemType="vehicle"
            itemId={vehicle.id}
            itemSlug={vehicle.slug}
            title={vehicle.name}
            location={vehicle.location}
            image={vehicle.image}
            price={vehicle.pricePerDay}
            rating={vehicle.rating}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.9fr] gap-8 items-start">
          <div className="space-y-8">
            <div className="relative h-[360px] sm:h-[420px] rounded-3xl overflow-hidden shadow-card">
              <SmartImage src={vehicle.image} alt={vehicle.name} fallbackLabel={vehicle.category} className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-slate-900/85 text-white text-xs font-bold">
                {vehicle.category}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-subtle mb-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary" /> {vehicle.location}, {vehicle.state}
                </span>
                <RatingBadge rating={vehicle.rating} reviewCount={vehicle.reviewCount} />
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
                {vehicle.name}
              </h1>
              <p className="mt-4 text-ink-muted leading-relaxed">{vehicle.description}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { Icon: Fuel, label: 'Fuel', value: vehicle.fuelType },
                { Icon: Gauge, label: 'Transmission', value: vehicle.transmission },
                { Icon: Users, label: 'Capacity', value: `${vehicle.seats} seats` },
                { Icon: Shield, label: 'Deposit (Refundable)', value: formatINR(vehicle.securityDeposit) },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="rounded-2xl bg-white border border-slate-200 p-4">
                  <Icon className="w-5 h-5 text-primary mb-1.5" />
                  <p className="text-[11px] text-ink-subtle uppercase font-semibold">{label}</p>
                  <p className="text-sm font-bold text-ink mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-bold text-ink">Features Included</h2>
                <ul className="space-y-2">
                  {vehicle.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-ink-muted">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" /> Pickup Requirements
                </h2>
                <ul className="space-y-2">
                  {vehicle.requirements.map((r) => (
                    <li key={r} className="text-sm text-ink-muted flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
                <p className="pt-2 text-xs font-semibold text-emerald-700">
                  {vehicle.availableUnits} unit{vehicle.availableUnits === 1 ? '' : 's'} ready for pickup
                </p>
              </div>
            </div>

            <ReviewsSection itemType="vehicle" itemId={vehicle.id} itemTitle={vehicle.name} />
          </div>

          <BookingWidget
            itemType="vehicle"
            itemId={vehicle.id}
            itemSlug={vehicle.slug}
            title={vehicle.name}
            price={vehicle.pricePerDay}
            unitLabel="day"
            available={vehicle.available && vehicle.availableUnits > 0}
            defaultDays={2}
          />
        </div>
      </div>
    </div>
  );
}
