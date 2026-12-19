'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, Heart, Sparkles, User as UserIcon, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate, formatINR } from '@/lib/utils';
import type { Booking, WishlistItem } from '@/lib/types';

export default function DashboardPage() {
  const { user, loading, setUser } = useAuth();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone || '');
    setCity(user.city || '');
    setBio(user.bio || '');
    Promise.all([
      fetch('/api/bookings').then((r) => (r.ok ? r.json() : { bookings: [] })),
      fetch('/api/wishlist').then((r) => (r.ok ? r.json() : { items: [] })),
    ]).then(([bData, wData]) => {
      setBookings(bData.bookings || []);
      setWishlist(wData.items || []);
    });
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, city, bio }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update profile');
      setUser(data.user);
      toast('Profile updated successfully!', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32 flex justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-20 px-4 text-center min-h-screen">
        <h1 className="text-2xl font-bold text-ink">Sign in to view your dashboard</h1>
        <p className="text-sm text-ink-muted mt-2">Manage your trips, profile, wishlist, and bookings in one place.</p>
        <Link href="/auth?next=/dashboard" className="inline-block mt-6 px-6 py-3 rounded-full bg-primary text-white text-sm font-bold">
          Login / Sign Up
        </Link>
      </div>
    );
  }

  const confirmedCount = bookings.filter((b) => b.bookingStatus === 'confirmed').length;

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
              Traveller Hub
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
          </div>
          <div className="flex gap-3">
            {user.role === 'admin' && (
              <Link href="/admin" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-ink text-white text-xs font-bold">
                <ShieldCheck className="w-4 h-4 text-accent" /> Admin Console
              </Link>
            )}
            <Link href="/trip-planner" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-ink text-xs font-bold">
              <Sparkles className="w-4 h-4" /> New AI Trip Plan
            </Link>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link href="/bookings" className="rounded-3xl bg-white border border-slate-200 p-6 shadow-card hover:border-primary/40 transition-colors">
            <CalendarCheck className="w-6 h-6 text-primary mb-3" />
            <p className="text-3xl font-extrabold text-ink tabular-nums">{bookings.length}</p>
            <p className="text-sm text-ink-muted">Total Bookings ({confirmedCount} confirmed)</p>
          </Link>
          <Link href="/wishlist" className="rounded-3xl bg-white border border-slate-200 p-6 shadow-card hover:border-primary/40 transition-colors">
            <Heart className="w-6 h-6 text-rose-500 mb-3" />
            <p className="text-3xl font-extrabold text-ink tabular-nums">{wishlist.length}</p>
            <p className="text-sm text-ink-muted">Saved Wishlist Items</p>
          </Link>
          <div className="rounded-3xl bg-primary text-white p-6 shadow-card">
            <UserIcon className="w-6 h-6 text-accent mb-3" />
            <p className="text-xl font-bold text-white capitalize">{user.role} Account</p>
            <p className="text-xs text-white/75 mt-1">Member since {formatDate(user.createdAt)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 items-start">
          {/* Edit Profile */}
          <form onSubmit={handleSaveProfile} className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">Profile Details</h2>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Email (read-only)</label>
              <input type="email" disabled value={user.email} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-ink-subtle" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Phone</label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Travel Bio</label>
              <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark disabled:opacity-60">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>

          {/* Recent Bookings */}
          <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Recent Bookings</h2>
              <Link href="/bookings" className="text-xs font-bold text-primary hover:underline">
                View all →
              </Link>
            </div>
            {bookings.length === 0 ? (
              <p className="text-sm text-ink-muted py-6 text-center">No bookings yet. Start exploring packages and adventures!</p>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 4).map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3.5">
                    <div>
                      <p className="text-sm font-bold text-ink">{b.itemTitle}</p>
                      <p className="text-xs text-ink-subtle">{b.bookingCode} • {formatDate(b.startDate)}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-primary tabular-nums">{formatINR(b.totalAmount)}</p>
                      <span
                        className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
