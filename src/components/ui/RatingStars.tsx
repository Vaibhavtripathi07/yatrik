import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function RatingBadge({
  rating,
  reviewCount,
  className,
  dark = false,
}: {
  rating: number;
  reviewCount?: number;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 text-xs font-semibold tabular-nums',
        dark ? 'text-white' : 'text-ink',
        className
      )}
    >
      <Star className="w-3.5 h-3.5 fill-accent text-accent shrink-0" />
      <span>{rating.toFixed(1)}</span>
      {typeof reviewCount === 'number' && (
        <span className={dark ? 'text-white/70 font-normal' : 'text-ink-subtle font-normal'}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
}
