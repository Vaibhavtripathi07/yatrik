'use client';

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  itemType: 'destination' | 'adventure' | 'package' | 'accommodation' | 'vehicle';
  itemId: string;
  itemSlug: string;
  title: string;
  location: string;
  image: string;
  price?: number;
  rating: number;
  className?: string;
}

export function WishlistButton({
  itemType,
  itemId,
  itemSlug,
  title,
  location,
  image,
  price,
  rating,
  className,
}: WishlistButtonProps) {
  const { user, wishlistIds, refreshWishlist } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const key = `${itemType}:${itemId}`;
  const isSaved = wishlistIds.has(key);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast('Sign in to save trips to your wishlist.', 'info');
      router.push('/auth?next=' + encodeURIComponent(window.location.pathname));
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType,
          itemId,
          itemSlug,
          title,
          location,
          image,
          price,
          rating,
        }),
      });
      if (!res.ok) throw new Error('Failed to update wishlist');
      const data = (await res.json()) as { saved: boolean };
      await refreshWishlist();
      toast(
        data.saved ? `Saved "${title}" to wishlist` : `Removed "${title}" from wishlist`,
        data.saved ? 'success' : 'info'
      );
    } catch {
      toast('Could not update wishlist. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={cn(
        'inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-ink shadow-sm hover:bg-white hover:scale-105 transition-all disabled:opacity-60',
        className
      )}
    >
      <Heart
        className={cn(
          'w-4 h-4 transition-colors',
          isSaved ? 'fill-rose-500 text-rose-500' : 'text-ink-muted'
        )}
      />
    </button>
  );
}
