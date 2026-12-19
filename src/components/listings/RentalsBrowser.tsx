'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { VehicleCard } from '@/components/cards/VehicleCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Vehicle, VehicleCategory } from '@/lib/types';

const CATEGORIES: ('All' | VehicleCategory)[] = [
  'All',
  'Bikes',
  'Scooters',
  'Royal Enfield',
  'Electric Scooters',
  'Cars',
  'SUVs',
];

export function RentalsBrowser({ vehicles }: { vehicles: Vehicle[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [transmission, setTransmission] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState(6000);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchQ =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q);
      const matchCat = category === 'All' || v.category === category;
      const matchTrans = transmission === 'All' || v.transmission === transmission;
      const matchPrice = v.pricePerDay <= maxPrice;
      return matchQ && matchCat && matchTrans && matchPrice;
    });
  }, [vehicles, query, category, transmission, maxPrice]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search model, brand, or hub…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={transmission}
            onChange={(e) => setTransmission(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value="All">Any Transmission</option>
            <option value="Manual">Manual</option>
            <option value="Automatic">Automatic</option>
          </select>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value={6000}>Any daily rate</option>
            <option value={800}>Under ₹800 / day</option>
            <option value={1500}>Under ₹1,500 / day</option>
            <option value={2500}>Under ₹2,500 / day</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  category === c ? 'bg-primary text-white' : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-ink-subtle shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {filtered.length} vehicles
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No rental vehicles found"
          description="Try selecting a different vehicle type or daily budget."
          onReset={() => {
            setQuery('');
            setCategory('All');
            setTransmission('All');
            setMaxPrice(6000);
          }}
        />
      )}
    </div>
  );
}
