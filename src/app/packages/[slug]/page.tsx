import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Users, XCircle } from 'lucide-react';
import { readDb } from '@/lib/store';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { BookingWidget } from '@/components/ui/BookingWidget';
import { ReviewsSection } from '@/components/ui/ReviewsSection';

export const dynamic = 'force-dynamic';

export default async function PackageDetailPage({ params }: { params: { slug: string } }) {
  const db = await readDb();
  const pkg = db.packages.find((p) => p.slug === params.slug);
  if (!pkg) notFound();

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center justify-between">
          <Link href="/packages" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary">
            <ArrowLeft className="w-4 h-4" />
            Back to Packages
          </Link>
          <WishlistButton
            itemType="package"
            itemId={pkg.id}
            itemSlug={pkg.slug}
            title={pkg.title}
            location={pkg.destinationName}
            image={pkg.image}
            price={pkg.price}
            rating={pkg.rating}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.9fr] gap-8 items-start">
          <div className="space-y-8">
            <div className="relative h-[380px] sm:h-[440px] rounded-3xl overflow-hidden shadow-card">
              <SmartImage src={pkg.image} alt={pkg.title} fallbackLabel={pkg.destinationName} className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary text-white text-xs font-bold">
                {pkg.category}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-ink-subtle mb-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-primary" /> {pkg.destinationName}, {pkg.state}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-primary" /> {pkg.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-4 h-4 text-primary" /> {pkg.groupSize}
                </span>
                <RatingBadge rating={pkg.rating} reviewCount={pkg.reviewCount} />
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
                {pkg.title}
              </h1>
              <p className="mt-4 text-ink-muted leading-relaxed">{pkg.description}</p>
            </div>

            {/* Day-wise Itinerary */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-ink">Day-Wise Itinerary</h2>
              <div className="space-y-3">
                {pkg.itinerary.map((step) => (
                  <div key={step.day} className="rounded-2xl bg-white border border-slate-200 p-5 flex gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold uppercase">Day</span>
                      <span className="text-xl font-extrabold leading-none">{step.day}</span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-ink">{step.title}</h3>
                      <p className="text-sm text-ink-muted mt-1 leading-relaxed">{step.description}</p>
                      <p className="text-xs font-semibold text-primary mt-2">Meals: {step.meals}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions / Exclusions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-bold text-ink">What&apos;s Included</h2>
                <ul className="space-y-2">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2 text-sm text-ink-muted">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      {inc}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-bold text-ink">Not Included</h2>
                <ul className="space-y-2">
                  {pkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2 text-sm text-ink-muted">
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      {exc}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ReviewsSection itemType="package" itemId={pkg.id} itemTitle={pkg.title} />
          </div>

          <BookingWidget
            itemType="package"
            itemId={pkg.id}
            itemSlug={pkg.slug}
            title={pkg.title}
            price={pkg.price}
            unitLabel="person"
            available={pkg.available}
            defaultDays={pkg.nights}
          />
        </div>
      </div>
    </div>
  );
}
