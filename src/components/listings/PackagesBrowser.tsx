'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PackageCard } from '@/components/cards/PackageCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { PackageCategory, TravelPackage } from '@/lib/types';

const CATEGORIES: ('All' | PackageCategory)[] = [
  'All',
  'Weekend Getaways',
  'Couple Packages',
  'Family Trips',
  'Group Adventures',
  'Budget Trips',
  'Luxury Holidays',
];

export function PackagesBrowser({ packages }: { packages: TravelPackage[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState(50000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = packages.filter((p) => {
      const matchQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.destinationName.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q);
      const matchCat = category === 'All' || p.category === category;
      const matchPrice = p.price <= maxPrice;
      return matchQ && matchCat && matchPrice;
    });
    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [packages, query, category, maxPrice, sortBy]);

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
              placeholder="Search destination or package…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value={50000}>Any Budget</option>
            <option value={7000}>Under ₹7,000</option>
            <option value={15000}>Under ₹15,000</option>
            <option value={25000}>Under ₹25,000</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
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
            {filtered.length} packages
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <PackageCard key={p.id} pkg={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No packages match these filters"
          description="Reset your filters to explore all curated Indian holiday packages."
          onReset={() => {
            setQuery('');
            setCategory('All');
            setMaxPrice(50000);
          }}
        />
      )}
    </div>
  );
}
