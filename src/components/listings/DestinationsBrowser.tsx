'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { DestinationCard } from '@/components/cards/DestinationCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Destination, Region } from '@/lib/types';

const REGIONS: ('All' | Region)[] = [
  'All',
  'North India',
  'South India',
  'East India',
  'Central India',
  'West India',
];

export function DestinationsBrowser({ destinations }: { destinations: Destination[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [region, setRegion] = useState<string>(params.get('region') || 'All');
  const [hiddenOnly, setHiddenOnly] = useState(params.get('hidden') === 'true');
  const [minRating, setMinRating] = useState(0);
  const [maxBudget, setMaxBudget] = useState(25000);
  const [sortBy, setSortBy] = useState<'popular' | 'budget-asc' | 'budget-desc' | 'rating'>('popular');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((d) => {
      const matchesQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q));
      const matchesRegion = region === 'All' || d.region === region;
      const matchesHidden = !hiddenOnly || d.isHiddenGem;
      const matchesRating = d.rating >= minRating;
      const matchesBudget = d.startingBudget <= maxBudget;
      return matchesQ && matchesRegion && matchesHidden && matchesRating && matchesBudget;
    });

    if (sortBy === 'budget-asc') list.sort((a, b) => a.startingBudget - b.startingBudget);
    if (sortBy === 'budget-desc') list.sort((a, b) => b.startingBudget - a.startingBudget);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [destinations, query, region, hiddenOnly, minRating, maxBudget, sortBy]);

  const reset = () => {
    setQuery('');
    setRegion('All');
    setHiddenOnly(false);
    setMinRating(0);
    setMaxBudget(25000);
    setSortBy('popular');
  };

  return (
    <div className="space-y-8">
      {/* Filter bar */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_0.9fr_0.9fr_0.9fr] gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, state, or vibe (e.g. Kashmir, snow)…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <select
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value={25000}>Any budget</option>
            <option value={5000}>Under ₹5,000</option>
            <option value={8000}>Under ₹8,000</option>
            <option value={12000}>Under ₹12,000</option>
            <option value={18000}>Under ₹18,000</option>
          </select>

          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value={0}>Any rating</option>
            <option value={4.5}>4.5+ stars</option>
            <option value={4.7}>4.7+ stars</option>
            <option value={4.8}>4.8+ stars</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="popular">Sort: Popular</option>
            <option value="budget-asc">Budget: Low to High</option>
            <option value="budget-desc">Budget: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  region === r
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
                }`}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setHiddenOnly((v) => !v)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                hiddenOnly
                  ? 'bg-accent text-ink'
                  : 'bg-accent-soft text-amber-900 hover:bg-accent/30'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Hidden Gems Only
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-subtle">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {filtered.length} destination{filtered.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No destinations matched your filters"
          description="Try widening your budget, selecting All regions, or clearing the search term."
          onReset={reset}
        />
      )}
    </div>
  );
}
