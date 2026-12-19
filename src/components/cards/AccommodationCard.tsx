import Link from 'next/link';
import { MapPin, Check } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { Accommodation } from '@/lib/types';

export function AccommodationCard({ stay }: { stay: Accommodation }) {
  return (
    <Link
      href={`/stays/${stay.slug}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-52 overflow-hidden">
        <SmartImage
          src={stay.image}
          alt={stay.name}
          fallbackLabel={stay.category}
          className="w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-primary shadow-sm">
            {stay.category}
          </span>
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
        <span
          className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm ${
            stay.available && stay.availableRooms > 0
              ? 'bg-emerald-900/80 text-emerald-100'
              : 'bg-red-900/80 text-red-100'
          }`}
        >
          {stay.available && stay.availableRooms > 0
            ? `${stay.availableRooms} rooms available`
            : 'Sold out'}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs text-ink-subtle flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            {stay.location}
          </span>
          <RatingBadge rating={stay.rating} reviewCount={stay.reviewCount} />
        </div>
        <h3 className="text-base font-bold text-ink leading-snug group-hover:text-primary transition-colors">
          {stay.name}
        </h3>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {stay.amenities.slice(0, 3).map((amenity) => (
            <span
              key={amenity}
              className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-ink-muted"
            >
              <Check className="w-3 h-3 text-primary" />
              {amenity}
            </span>
          ))}
        </div>

        <div className="mt-auto pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-lg font-extrabold text-ink tabular-nums">
            {formatINR(stay.pricePerNight)}
            <span className="text-xs font-normal text-ink-subtle"> / night</span>
          </p>
          <span className="text-xs font-bold text-primary group-hover:text-accent-dark transition-colors">
            Check Rooms →
          </span>
        </div>
      </div>
    </Link>
  );
}
