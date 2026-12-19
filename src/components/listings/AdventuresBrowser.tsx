'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { AdventureCard } from '@/components/cards/AdventureCard';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Adventure, AdventureCategory } from '@/lib/types';

const CATEGORIES: ('All' | AdventureCategory)[] = [
  'All',
  'Paragliding',
  'River Rafting',
  'Trekking',
  'Scuba Diving',
  'Bungee Jumping',
  'Camping',
  'Skiing',
  'Ziplining',
  'Wildlife Safari',
  'Boating',
];

export function AdventuresBrowser({ adventures }: { adventures: Adventure[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [difficulty, setDifficulty] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [minRating, setMinRating] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return adventures.filter((a) => {
      const matchQ =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      const matchCat = category === 'All' || a.category === category;
      const matchDiff = difficulty === 'All' || a.difficulty === difficulty;
      const matchPrice = a.price <= maxPrice;
      const matchRating = a.rating >= minRating;
      return matchQ && matchCat && matchDiff && matchPrice && matchRating;
    });
  }, [adventures, query, category, difficulty, maxPrice, minRating]);

  const reset = () => {
    setQuery('');
    setCategory('All');
    setDifficulty('All');
    setMaxPrice(10000);
    setMinRating(0);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-card space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-1">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search activity or city…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value="All">Any Difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Moderate">Moderate</option>
            <option value="Challenging">Challenging</option>
          </select>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value={10000}>Any Price</option>
            <option value={2000}>Under ₹2,000</option>
            <option value={3500}>Under ₹3,500</option>
            <option value={5000}>Under ₹5,000</option>
          </select>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
          >
            <option value={0}>Any Rating</option>
            <option value={4.7}>4.7+ stars</option>
            <option value={4.8}>4.8+ stars</option>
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
                  category === c ? 'bg-accent text-ink' : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-ink-subtle shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {filtered.length} activities
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((a) => (
            <AdventureCard key={a.id} adventure={a} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No adventures found"
          description="Try broadening your price range or choosing a different category."
          onReset={reset}
        />
      )}
    </div>
  );
}
