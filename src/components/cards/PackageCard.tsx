import Link from 'next/link';
import { Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { TravelPackage } from '@/lib/types';

export function PackageCard({ pkg }: { pkg: TravelPackage }) {
  const discount =
    pkg.originalPrice > pkg.price
      ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100)
      : 0;

  return (
    <Link
      href={`/packages/${pkg.slug}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-56 overflow-hidden">
        <SmartImage
          src={pkg.image}
          alt={pkg.title}
          fallbackLabel={pkg.destinationName}
          className="w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary text-white">
              {pkg.category}
            </span>
            {discount > 0 && (
              <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-accent text-ink">
                {discount}% OFF
              </span>
            )}
          </div>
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
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-ink backdrop-blur-sm flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-primary" />
          {pkg.duration}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-medium text-ink-subtle flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-accent-dark" />
            {pkg.destinationName}, {pkg.state}
          </span>
          <RatingBadge rating={pkg.rating} reviewCount={pkg.reviewCount} />
        </div>

        <h3 className="text-lg font-bold text-ink leading-snug group-hover:text-primary transition-colors">
          {pkg.title}
        </h3>

        <ul className="mt-3 space-y-1.5">
          {pkg.inclusions.slice(0, 3).map((inc) => (
            <li key={inc} className="text-xs text-ink-muted flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">{inc}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-4 border-t border-slate-100 mt-4 flex items-end justify-between gap-3">
          <div>
            {pkg.originalPrice > pkg.price && (
              <p className="text-xs text-ink-subtle line-through tabular-nums">
                {formatINR(pkg.originalPrice)}
              </p>
            )}
            <p className="text-xl font-extrabold text-primary tabular-nums leading-none">
              {formatINR(pkg.price)}
              <span className="text-xs font-normal text-ink-subtle"> / person</span>
            </p>
          </div>
          <span className="px-4 py-2 rounded-full bg-primary text-white text-xs font-bold group-hover:bg-accent group-hover:text-ink transition-colors shrink-0">
            View Details
          </span>
        </div>
      </div>
    </Link>
  );
}
