'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, MapPin, Trash2 } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { SmartImage } from '@/components/ui/SmartImage';
import { RatingBadge } from '@/components/ui/RatingStars';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatINR, getDetailPath } from '@/lib/utils';
import type { WishlistItem } from '@/lib/types';

export default function WishlistPage() {
  const { user, loading: authLoading, refreshWishlist } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) load();
    else if (!authLoading) setLoading(false);
  }, [user, authLoading]);

  const remove = async (item: WishlistItem) => {
    await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    await refreshWishlist();
    await load();
    toast(`Removed "${item.title}" from wishlist`, 'info');
  };

  if (loading || authLoading) {
    return (
      <div className="pt-32 flex justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-20 px-4 text-center min-h-screen">
        <h1 className="text-2xl font-bold text-ink">Sign in to view your saved wishlist</h1>
        <Link href="/auth?next=/wishlist" className="inline-block mt-6 px-6 py-3 rounded-full bg-primary text-white text-sm font-bold">
          Login / Sign Up
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
            Saved Trips
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">My Wishlist</h1>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="Your wishlist is empty"
            description="Tap the heart icon on any destination, adventure, package, stay, or vehicle to save it here."
            actionLabel="Explore Destinations"
            actionHref="/destinations"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item.id} className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-card flex flex-col">
                <Link href={getDetailPath(item.itemType, item.itemSlug)} className="relative h-48 block">
                  <SmartImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 text-primary text-[10px] font-bold uppercase">
                    {item.itemType}
                  </span>
                </Link>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-ink-subtle flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-primary" /> {item.location}
                    </span>
                    <RatingBadge rating={item.rating} />
                  </div>
                  <Link href={getDetailPath(item.itemType, item.itemSlug)} className="text-base font-bold text-ink hover:text-primary line-clamp-1">
                    {item.title}
                  </Link>
                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
                    <span className="text-sm font-extrabold text-primary tabular-nums">
                      {item.price ? formatINR(item.price) : 'Explore'}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
