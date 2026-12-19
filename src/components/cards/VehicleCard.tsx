import Link from 'next/link';
import { Fuel, Gauge, MapPin, Users } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { formatINR } from '@/lib/utils';
import type { Vehicle } from '@/lib/types';

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <Link
      href={`/rentals/${vehicle.slug}`}
      className="group flex flex-col rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative h-48 overflow-hidden bg-slate-100">
        <SmartImage
          src={vehicle.image}
          alt={vehicle.name}
          fallbackLabel={vehicle.category}
          className="w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/85 text-white backdrop-blur-sm">
            {vehicle.category}
          </span>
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
        <span
          className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            vehicle.available && vehicle.availableUnits > 0
              ? 'bg-emerald-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {vehicle.available && vehicle.availableUnits > 0 ? 'Available Now' : 'Booked Out'}
        </span>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs text-ink-subtle flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            {vehicle.location}
          </span>
          <RatingBadge rating={vehicle.rating} />
        </div>
        <h3 className="text-base font-bold text-ink leading-snug group-hover:text-primary transition-colors">
          {vehicle.name}
        </h3>

        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-ink-muted">
          <div className="flex items-center gap-1 bg-slate-50 rounded-lg px-2 py-1.5">
            <Fuel className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">{vehicle.fuelType}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 rounded-lg px-2 py-1.5">
            <Gauge className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="truncate">{vehicle.transmission}</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-50 rounded-lg px-2 py-1.5">
            <Users className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{vehicle.seats} seat</span>
          </div>
        </div>

        <div className="mt-auto pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-lg font-extrabold text-primary tabular-nums">
            {formatINR(vehicle.pricePerDay)}
            <span className="text-xs font-normal text-ink-subtle"> / day</span>
          </p>
          <span className="px-3 py-1.5 rounded-full bg-primary-soft text-primary text-xs font-bold group-hover:bg-primary group-hover:text-white transition-colors">
            Rent Now
          </span>
        </div>
      </div>
    </Link>
  );
}
