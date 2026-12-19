import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Check, Clock, MapPin, Users } from 'lucide-react';
import { readDb } from '@/lib/store';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { BookingWidget } from '@/components/ui/BookingWidget';
import { MapEmbed } from '@/components/ui/MapEmbed';
import { ReviewsSection } from '@/components/ui/ReviewsSection';
import { formatINR } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function StayDetailPage({ params }: { params: { slug: string } }) {
  const db = await readDb();
  const stay = db.accommodations.find((s) => s.slug === params.slug);
  if (!stay) notFound();

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between">
          <Link href="/stays" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to Stays
          </Link>
          <WishlistButton
            itemType="accommodation"
            itemId={stay.id}
            itemSlug={stay.slug}
            title={stay.name}
            location={stay.location}
            image={stay.image}
            price={stay.pricePerNight}
            rating={stay.rating}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.9fr] gap-8 items-start">
          <div className="space-y-8">
            <div className="relative h-[380px] sm:h-[440px] rounded-3xl overflow-hidden shadow-card">
              <SmartImage src={stay.image} alt={stay.name} fallbackLabel={stay.category} className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white text-primary text-xs font-bold shadow-sm">
                {stay.category}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-subtle mb-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary" /> {stay.location}, {stay.state}
                </span>
                <RatingBadge rating={stay.rating} reviewCount={stay.reviewCount} />
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">{stay.name}</h1>
              <p className="mt-4 text-ink-muted leading-relaxed">{stay.description}</p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-ink-muted">
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Check-in: {stay.checkIn}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Check-out: {stay.checkOut}
                </span>
              </div>
            </div>

            <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-xl font-bold text-ink">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {stay.amenities.map((a) => (
                  <div key={a} className="flex items-center gap-2 text-sm text-ink-muted">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    {a}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-ink">Room Options</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {stay.roomTypes.map((room) => (
                  <div key={room.name} className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-ink">{room.name}</h3>
                      <p className="text-xs text-ink-subtle flex items-center gap-1 mt-1">
                        <Users className="w-3.5 h-3.5" /> Up to {room.capacity} guest{room.capacity > 1 ? 's' : ''}
                      </p>
                    </div>
                    <p className="text-lg font-extrabold text-primary tabular-nums">
                      {formatINR(room.price)}
                      <span className="block text-[10px] font-normal text-ink-subtle text-right">/ night</span>
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <MapEmbed latitude={stay.latitude} longitude={stay.longitude} title={stay.name} />
            <ReviewsSection itemType="accommodation" itemId={stay.id} itemTitle={stay.name} />
          </div>

          <BookingWidget
            itemType="accommodation"
            itemId={stay.id}
            itemSlug={stay.slug}
            title={stay.name}
            price={stay.pricePerNight}
            unitLabel="night"
            available={stay.available && stay.availableRooms > 0}
            defaultDays={2}
          />
        </div>
      </div>
    </div>
  );
}
