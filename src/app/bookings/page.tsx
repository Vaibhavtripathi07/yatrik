'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Loader2, XCircle } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { SmartImage } from '@/components/ui/SmartImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, formatINR, getDetailPath } from '@/lib/utils';
import type { Booking } from '@/lib/types';

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadBookings();
    else if (!authLoading) setLoading(false);
  }, [user, authLoading]);

  const handleCancel = async (id: string) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingStatus: 'cancelled' }),
    });
    if (res.ok) {
      toast('Booking cancelled.', 'info');
      await loadBookings();
    } else {
      toast('Could not cancel booking.', 'error');
    }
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
        <h1 className="text-2xl font-bold text-ink">Sign in to view your bookings</h1>
        <Link href="/auth?next=/bookings" className="inline-block mt-6 px-6 py-3 rounded-full bg-primary text-white text-sm font-bold">
          Login / Sign Up
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
            Booking History
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">My Bookings</h1>
        </div>

        {bookings.length === 0 ? (
          <EmptyState
            title="You have no bookings yet"
            description="Discover packages, adventure experiences, stays, and rental bikes across India."
            actionLabel="Explore Packages"
            actionHref="/packages"
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-3xl bg-white border border-slate-200 p-5 shadow-card flex flex-col sm:flex-row gap-5">
                <Link href={getDetailPath(b.itemType, b.itemSlug)} className="shrink-0">
                  <SmartImage src={b.itemImage} alt={b.itemTitle} className="w-full sm:w-40 h-32 rounded-2xl object-cover" />
                </Link>
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary bg-primary-soft px-2.5 py-0.5 rounded-full">
                        {b.bookingCode}
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          b.bookingStatus === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.bookingStatus === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.bookingStatus}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-ink mt-2">{b.itemTitle}</h2>
                    <p className="text-xs text-ink-subtle flex flex-wrap items-center gap-3 mt-1">
                      <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {b.location}</span>
                      <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {formatDate(b.startDate)} → {formatDate(b.endDate)}</span>
                      <span>{b.travellers} traveller{b.travellers > 1 ? 's' : ''}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-[11px] text-ink-subtle">Payment: {b.paymentStatus}</p>
                      <p className="text-lg font-extrabold text-primary tabular-nums">{formatINR(b.totalAmount)}</p>
                    </div>
                    {b.bookingStatus !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel Booking
                      </button>
                    )}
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
