'use client';

import { useEffect, useState } from 'react';
import { Star, MessageSquarePlus } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate } from '@/lib/utils';
import type { Review } from '@/lib/types';

export function ReviewsSection({
  itemType,
  itemId,
  itemTitle,
}: {
  itemType: 'destination' | 'adventure' | 'package' | 'accommodation' | 'vehicle';
  itemId: string;
  itemTitle: string;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = async () => {
    try {
      const res = await fetch(`/api/reviews?itemType=${itemType}&itemId=${encodeURIComponent(itemId)}`);
      if (res.ok) {
        const data = (await res.json()) as { reviews: Review[] };
        setReviews(data.reviews);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemType, itemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Please sign in to post a review.', 'info');
      return;
    }
    if (comment.trim().length < 10) {
      toast('Please write at least 10 characters.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType,
          itemId,
          itemTitle,
          rating,
          comment: comment.trim(),
        }),
      });
      if (!res.ok) throw new Error('Could not submit review');
      setComment('');
      setRating(5);
      await loadReviews();
      toast('Thank you! Your review has been published.', 'success');
    } catch {
      toast('Failed to submit review. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold text-ink">Traveller Reviews ({reviews.length})</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reviews.map((rev) => (
          <div key={rev.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-soft text-primary font-bold flex items-center justify-center uppercase">
                  {rev.userName.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-bold text-ink">{rev.userName}</p>
                  <p className="text-xs text-ink-subtle">
                    {rev.userCity || 'India'} • {formatDate(rev.createdAt)}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-soft text-amber-900 text-xs font-bold">
                <Star className="w-3 h-3 fill-accent text-accent" />
                {rev.rating}.0
              </div>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">{rev.comment}</p>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="md:col-span-2 rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-6 text-center text-sm text-ink-muted">
            No reviews yet. Be the first traveller to share your experience!
          </div>
        )}
      </div>

      {/* Add review form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="w-5 h-5 text-primary" />
          <h3 className="text-base font-bold text-ink">Share your experience</h3>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              aria-label={`Rate ${star} stars`}
              className="p-1"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  star <= rating ? 'fill-accent text-accent' : 'text-slate-300'
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-xs font-semibold text-ink-muted">{rating} out of 5</span>
        </div>
        <textarea
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            user
              ? 'Tell fellow travellers what stood out...'
              : 'Sign in to post your review of this experience.'
          }
          className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
        />
        <button
          type="submit"
          disabled={submitting || !user}
          className="px-6 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50"
        >
          {submitting ? 'Publishing…' : user ? 'Submit Review' : 'Sign in to Review'}
        </button>
      </form>
    </section>
  );
}
