'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { AccommodationCard } from '@/components/cards/AccommodationCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Accommodation, AccommodationCategory } from '@/lib/types';

const CATEGORIES: ('All' | AccommodationCategory)[] = [
  'All',
  'Hostels',
  'Hotels',
  'Homestays',
  'Resorts',
  'Camps',
  'Guest Houses',
];

export function StaysBrowser({ stays }: { stays: Accommodation[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [onlyAvailable, setOnlyAvailable] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stays.filter((s) => {
      const matchQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q);
      const matchCat = category === 'All' || s.category === category;
      const matchPrice = s.pricePerNight <= maxPrice;
      const matchAvail = !onlyAvailable || (s.available && s.availableRooms > 0);
      return matchQ && matchCat && matchPrice && matchAvail;
    });
  }, [stays, query, category, maxPrice, onlyAvailable]);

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
              placeholder="Search stay name or city…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value={15000}>Any price / night</option>
            <option value={1500}>Under ₹1,500 / night</option>
            <option value={3000}>Under ₹3,000 / night</option>
            <option value={5000}>Under ₹5,000 / night</option>
          </select>
          <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded accent-primary w-4 h-4"
            />
            Show available rooms only
          </label>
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
            {filtered.length} stays
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((s) => (
            <AccommodationCard key={s.id} stay={s} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No stays found"
          description="Try increasing your nightly budget or checking another stay category."
          onReset={() => {
            setQuery('');
            setCategory('All');
            setMaxPrice(15000);
            setOnlyAvailable(false);
          }}
        />
      )}
    </div>
  );
}
