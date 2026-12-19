import Link from 'next/link';
import { Clock, MapPin } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { Adventure } from '@/lib/types';

export function AdventureCard({ adventure }: { adventure: Adventure }) {
  return (
    <Link
      href={`/adventures/${adventure.slug}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-52 overflow-hidden">
        <SmartImage
          src={adventure.image}
          alt={adventure.title}
          fallbackLabel={adventure.category}
          className="w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-accent text-ink shadow-sm">
            {adventure.category}
          </span>
          <WishlistButton
            itemType="adventure"
            itemId={adventure.id}
            itemSlug={adventure.slug}
            title={adventure.title}
            location={adventure.location}
            image={adventure.image}
            price={adventure.price}
            rating={adventure.rating}
          />
        </div>
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-950/70 backdrop-blur-sm text-white">
          {adventure.difficulty}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs text-ink-subtle flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            {adventure.location}
          </span>
          <RatingBadge rating={adventure.rating} reviewCount={adventure.reviewCount} />
        </div>
        <h3 className="text-base font-bold text-ink leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {adventure.title}
        </h3>
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-ink-muted">
          <Clock className="w-3.5 h-3.5 text-secondary-dark" />
          <span>{adventure.duration}</span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
          <div>
            <p className="text-base font-extrabold text-primary tabular-nums">
              {formatINR(adventure.price)}
              <span className="text-[11px] font-normal text-ink-subtle"> / person</span>
            </p>
          </div>
          <span className="text-xs font-bold text-ink px-3 py-1.5 rounded-full bg-slate-100 group-hover:bg-primary group-hover:text-white transition-colors">
            Details
          </span>
        </div>
      </div>
    </Link>
  );
}
