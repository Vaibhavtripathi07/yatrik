import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Clock, MapPin, Navigation, Sparkles, ArrowLeft, Wallet } from 'lucide-react';
import { readDb } from '@/lib/store';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { MapEmbed } from '@/components/ui/MapEmbed';
import { ReviewsSection } from '@/components/ui/ReviewsSection';
import { AdventureCard } from '@/components/cards/AdventureCard';
import { PackageCard } from '@/components/cards/PackageCard';
import { AccommodationCard } from '@/components/cards/AccommodationCard';
import { VehicleCard } from '@/components/cards/VehicleCard';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function DestinationDetailPage({ params }: { params: { slug: string } }) {
  const db = await readDb();
  const dest = db.destinations.find((d) => d.slug === params.slug);
  if (!dest) notFound();

  const adventures = db.adventures.filter((a) => a.destinationSlug === dest.slug);
  const packages = db.packages.filter((p) => p.destinationSlug === dest.slug);
  const stays = db.accommodations.filter((s) => s.destinationSlug === dest.slug);
  const vehicles = db.vehicles.filter((v) => v.destinationSlug === dest.slug);

  return (
    <div className="pt-20 pb-20 bg-background min-h-screen">
      {/* Hero Banner */}
      <div className="relative h-[52vh] min-h-[380px] overflow-hidden">
        <SmartImage
          src={dest.image}
          alt={dest.name}
          fallbackLabel={dest.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-slate-950/20" />
        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-8">
          <div className="flex items-center justify-between">
            <Link
              href="/destinations"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 text-ink text-xs font-bold hover:bg-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Destinations
            </Link>
            <WishlistButton
              itemType="destination"
              itemId={dest.id}
              itemSlug={dest.slug}
              title={dest.name}
              location={dest.state}
              image={dest.image}
              price={dest.startingBudget}
              rating={dest.rating}
            />
          </div>

          <div className="text-white max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-accent text-ink text-xs font-bold">
                {dest.region}
              </span>
              {dest.isHiddenGem && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5 text-accent" /> Hidden Gem
                </span>
              )}
              <RatingBadge
                rating={dest.rating}
                reviewCount={dest.reviewCount}
                dark
                className="bg-black/40 px-3 py-1 rounded-full"
              />
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white">
              {dest.name}
            </h1>
            <p className="mt-2 text-base sm:text-lg text-white/90 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" />
              {dest.state} — {dest.tagline}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-14">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { Icon: Calendar, label: 'Best Time to Visit', value: dest.bestTimeToVisit },
            { Icon: Clock, label: 'Ideal Duration', value: dest.idealDuration },
            { Icon: Wallet, label: 'Starting Budget', value: `${formatINR(dest.startingBudget)} / person` },
            { Icon: Navigation, label: 'Region', value: `${dest.region}, ${dest.state}` },
          ].map(({ Icon, label, value }) => (
            <div key={label} className="rounded-2xl bg-white border border-slate-200 p-4 flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-subtle font-semibold">
                  {label}
                </p>
                <p className="text-sm font-bold text-ink mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Overview + Map */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.9fr] gap-8 items-start">
          <div className="space-y-8">
            <section className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
              <h2 className="text-2xl font-bold text-ink">About {dest.name}</h2>
              <p className="text-ink-muted leading-relaxed">{dest.description}</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {dest.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-primary-soft text-primary text-xs font-semibold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="pt-4 border-t border-slate-100">
                <h3 className="text-sm font-bold text-ink mb-1.5">How to Reach</h3>
                <p className="text-sm text-ink-muted">{dest.howToReach}</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-ink">Top Attractions in {dest.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {dest.attractions.map((attr) => (
                  <div key={attr.name} className="rounded-2xl bg-white border border-slate-200 p-5">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-accent-soft text-amber-900 text-[11px] font-bold mb-2">
                      {attr.duration}
                    </span>
                    <h3 className="text-base font-bold text-ink">{attr.name}</h3>
                    <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">
                      {attr.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-5">
            <MapEmbed latitude={dest.latitude} longitude={dest.longitude} title={dest.name} />
            <div className="rounded-3xl bg-primary text-white p-6 space-y-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                Plan {dest.name} with AI
              </h3>
              <p className="text-sm text-white/80">
                Generate a customized day-by-day itinerary with estimated expenses, stays, and routes.
              </p>
              <Link
                href={`/trip-planner?destination=${encodeURIComponent(dest.name)}`}
                className="inline-flex items-center justify-center w-full py-3 rounded-full bg-accent hover:bg-amber-400 text-ink font-bold text-sm transition-colors"
              >
                Create Custom Itinerary
              </Link>
            </div>
          </div>
        </div>

        {/* Related Packages */}
        {packages.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-ink">Travel Packages in {dest.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.map((p) => (
                <PackageCard key={p.id} pkg={p} />
              ))}
            </div>
          </section>
        )}

        {/* Related Adventures */}
        {adventures.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-ink">Adventures in {dest.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {adventures.map((a) => (
                <AdventureCard key={a.id} adventure={a} />
              ))}
            </div>
          </section>
        )}

        {/* Related Stays */}
        {stays.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-ink">Recommended Stays in {dest.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stays.map((s) => (
                <AccommodationCard key={s.id} stay={s} />
              ))}
            </div>
          </section>
        )}

        {/* Related Vehicles */}
        {vehicles.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold text-ink">Vehicle Rentals in {dest.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vehicles.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          </section>
        )}

        <ReviewsSection itemType="destination" itemId={dest.id} itemTitle={dest.name} />
      </div>
    </div>
  );
}
