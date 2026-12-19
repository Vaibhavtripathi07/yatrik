import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, ShieldAlert, Mountain } from 'lucide-react';
import { readDb } from '@/lib/store';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { BookingWidget } from '@/components/ui/BookingWidget';
import { MapEmbed } from '@/components/ui/MapEmbed';
import { ReviewsSection } from '@/components/ui/ReviewsSection';

export const dynamic = 'force-dynamic';

export default async function AdventureDetailPage({ params }: { params: { slug: string } }) {
  const db = await readDb();
  const adv = db.adventures.find((a) => a.slug === params.slug);
  if (!adv) notFound();

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/adventures"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Adventures
          </Link>
          <WishlistButton
            itemType="adventure"
            itemId={adv.id}
            itemSlug={adv.slug}
            title={adv.title}
            location={adv.location}
            image={adv.image}
            price={adv.price}
            rating={adv.rating}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.9fr] gap-8 items-start">
          <div className="space-y-8">
            <div className="relative h-[380px] sm:h-[440px] rounded-3xl overflow-hidden shadow-card">
              <SmartImage
                src={adv.image}
                alt={adv.title}
                fallbackLabel={adv.category}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-accent text-ink text-xs font-bold">
                {adv.category}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-subtle mb-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary" /> {adv.location}, {adv.state}
                </span>
                <RatingBadge rating={adv.rating} reviewCount={adv.reviewCount} />
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
                {adv.title}
              </h1>
              <p className="mt-4 text-ink-muted leading-relaxed">{adv.description}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <Clock className="w-5 h-5 text-primary mb-1.5" />
                <p className="text-xs text-ink-subtle">Duration</p>
                <p className="text-sm font-bold text-ink">{adv.duration}</p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <Mountain className="w-5 h-5 text-primary mb-1.5" />
                <p className="text-xs text-ink-subtle">Difficulty</p>
                <p className="text-sm font-bold text-ink">{adv.difficulty}</p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4 col-span-2 sm:col-span-1">
                <Calendar className="w-5 h-5 text-primary mb-1.5" />
                <p className="text-xs text-ink-subtle">Best Season</p>
                <p className="text-sm font-bold text-ink">{adv.bestSeason}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-bold text-ink">Highlights & Inclusions</h2>
                <ul className="space-y-2">
                  {[...adv.highlights, ...adv.inclusions].map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-ink-muted">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-amber-50/70 border border-amber-200/80 p-6 space-y-3">
                <h2 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-accent-dark" />
                  Safety Notes
                </h2>
                <ul className="space-y-2">
                  {adv.safetyNotes.map((note) => (
                    <li key={note} className="text-sm text-amber-900/90 flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent-dark shrink-0" />
                      {note}
                    </li>
                  ))}
                </ul>
                <p className="pt-2 text-xs font-semibold text-amber-900">
                  {adv.availableSlots} slots currently open
                </p>
              </div>
            </div>

            <MapEmbed latitude={adv.latitude} longitude={adv.longitude} title={adv.location} />
            <ReviewsSection itemType="adventure" itemId={adv.id} itemTitle={adv.title} />
          </div>

          <BookingWidget
            itemType="adventure"
            itemId={adv.id}
            itemSlug={adv.slug}
            title={adv.title}
            price={adv.price}
            unitLabel="person"
            available={adv.available && adv.availableSlots > 0}
            defaultDays={0}
          />
        </div>
      </div>
    </div>
  );
}
