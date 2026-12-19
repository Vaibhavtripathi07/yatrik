import Link from 'next/link';
import { MapPin, ArrowUpRight, Sparkles } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { Destination } from '@/lib/types';

export function DestinationCard({ destination }: { destination: Destination }) {
  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-60 overflow-hidden">
        <SmartImage
          src={destination.image}
          alt={destination.name}
          fallbackLabel={destination.name}
          className="w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-black/15" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 text-primary backdrop-blur-sm">
            {destination.isHiddenGem && <Sparkles className="w-3 h-3 text-accent" />}
            {destination.isHiddenGem ? 'Hidden Gem' : destination.region}
          </span>
          <WishlistButton
            itemType="destination"
            itemId={destination.id}
            itemSlug={destination.slug}
            title={destination.name}
            location={destination.state}
            image={destination.image}
            price={destination.startingBudget}
            rating={destination.rating}
          />
        </div>

        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white">
          <div>
            <h3 className="text-xl font-bold text-white leading-tight">{destination.name}</h3>
            <p className="text-xs text-white/85 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-accent" />
              {destination.state}
            </p>
          </div>
          <RatingBadge rating={destination.rating} dark className="bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full" />
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-sm text-ink-muted line-clamp-2 leading-relaxed">{destination.tagline}</p>
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-ink-subtle font-medium">From</p>
            <p className="text-base font-bold text-ink tabular-nums">
              {formatINR(destination.startingBudget)}
              <span className="text-xs font-normal text-ink-subtle"> / person</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-primary-soft text-primary text-xs font-bold group-hover:bg-primary group-hover:text-white transition-colors">
            Explore
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
