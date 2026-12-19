'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Users,
  CalendarCheck,
  IndianRupee,
  MapPin,
  Plus,
  Trash2,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate, formatINR } from '@/lib/utils';
import type {
  Accommodation,
  Adventure,
  Booking,
  ContactMessage,
  Destination,
  PublicUser,
  Review,
  TravelPackage,
  Vehicle,
} from '@/lib/types';

type Tab =
  | 'overview'
  | 'bookings'
  | 'destinations'
  | 'adventures'
  | 'packages'
  | 'stays'
  | 'rentals'
  | 'users'
  | 'reviews'
  | 'messages';

interface OverviewPayload {
  stats: Record<string, number>;
  revenueByType: { name: string; revenue: number; count: number }[];
  users: PublicUser[];
  bookings: Booking[];
  reviews: Review[];
  messages: ContactMessage[];
  destinations: Destination[];
  adventures: Adventure[];
  packages: TravelPackage[];
  accommodations: Accommodation[];
  vehicles: Vehicle[];
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newPrice, setNewPrice] = useState('4999');

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.ok) {
        setData(await res.json());
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') loadOverview();
    else if (!authLoading) setLoading(false);
  }, [user, authLoading]);

  const handleBookingStatus = async (id: string, bookingStatus: 'confirmed' | 'cancelled' | 'pending') => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingStatus }),
    });
    if (res.ok) {
      toast(`Booking updated to ${bookingStatus}`, 'success');
      loadOverview();
    }
  };

  const handleDelete = async (endpoint: string, id: string, label: string) => {
    const res = await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
    if (res.ok) {
      toast(`Deleted ${label}`, 'info');
      loadOverview();
    } else {
      toast(`Could not delete ${label}`, 'error');
    }
  };

  const handleQuickAdd = async (e: React.FormEvent, target: 'destinations' | 'adventures' | 'packages' | 'stays' | 'rentals') => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const img = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80';
    const priceNum = Number(newPrice) || 4999;

    const payloads: Record<typeof target, Record<string, unknown>> = {
      destinations: {
        name: newTitle.trim(),
        state: newLocation.trim() || 'India',
        region: 'North India',
        tagline: 'Curated destination added via Admin Console',
        description: `Discover the scenic charm and culture of ${newTitle.trim()}.`,
        image: img,
        gallery: [img],
        bestTimeToVisit: 'Oct – Mar',
        idealDuration: '3 Days',
        startingBudget: priceNum,
        latitude: 28.6139,
        longitude: 77.209,
        attractions: [{ name: `${newTitle.trim()} Viewpoint`, description: 'Panoramic highlight.', duration: '2 Hours' }],
        tags: ['Curated'],
        isTrending: false,
        isHiddenGem: true,
        howToReach: 'Accessible by road, rail, and nearest regional airport.',
      },
      adventures: {
        title: newTitle.trim(),
        category: 'Trekking',
        destinationSlug: 'manali',
        location: newLocation.trim() || 'Manali',
        state: 'Himachal Pradesh',
        region: 'North India',
        price: priceNum,
        duration: '4 Hours',
        difficulty: 'Moderate',
        image: img,
        gallery: [img],
        description: 'Certified adventure experience added by YATRIK admin.',
        highlights: ['Certified Guide'],
        inclusions: ['Safety Gear'],
        safetyNotes: ['Follow guide instructions'],
        bestSeason: 'Oct – Jun',
        availableSlots: 12,
        available: true,
        latitude: 32.2432,
        longitude: 77.1892,
      },
      packages: {
        title: newTitle.trim(),
        category: 'Weekend Getaways',
        destinationSlug: 'manali',
        destinationName: newLocation.trim() || 'Manali',
        state: 'India',
        region: 'North India',
        price: priceNum,
        originalPrice: Math.round(priceNum * 1.2),
        duration: '2 Nights / 3 Days',
        days: 3,
        nights: 2,
        image: img,
        gallery: [img],
        description: 'Curated travel package managed via Admin Console.',
        inclusions: ['Stay', 'Breakfast', 'Local Guide'],
        exclusions: ['Personal expenses'],
        itinerary: [{ day: 1, title: 'Arrival & Sightseeing', description: 'Check in and explore.', meals: 'Breakfast' }],
        groupSize: '2–12 Travellers',
        available: true,
        featured: false,
      },
      stays: {
        name: newTitle.trim(),
        category: 'Hotels',
        destinationSlug: 'manali',
        location: newLocation.trim() || 'Manali',
        state: 'India',
        region: 'North India',
        pricePerNight: priceNum,
        image: img,
        gallery: [img],
        description: 'Verified stay property added by YATRIK admin.',
        amenities: ['Wi-Fi', 'Breakfast', 'Mountain View'],
        roomTypes: [{ name: 'Deluxe Room', price: priceNum, capacity: 2 }],
        checkIn: '1:00 PM',
        checkOut: '11:00 AM',
        availableRooms: 8,
        available: true,
        latitude: 32.2432,
        longitude: 77.1892,
      },
      rentals: {
        name: newTitle.trim(),
        brand: 'YATRIK Fleet',
        category: 'Bikes',
        destinationSlug: 'goa',
        location: newLocation.trim() || 'Goa',
        state: 'Goa',
        pricePerDay: priceNum,
        securityDeposit: 2000,
        fuelType: 'Petrol',
        transmission: 'Manual',
        seats: 2,
        image: img,
        gallery: [img],
        description: 'Serviced rental vehicle managed by YATRIK.',
        features: ['2 Helmets', 'Roadside Assist'],
        requirements: ['Valid Driving License'],
        availableUnits: 5,
        available: true,
      },
    };

    const res = await fetch(`/api/${target}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloads[target]),
    });
    if (res.ok) {
      toast(`Added "${newTitle}" to ${target}!`, 'success');
      setNewTitle('');
      setNewLocation('');
      loadOverview();
    } else {
      const err = await res.json();
      toast(err.error || 'Failed to add item', 'error');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="pt-32 flex justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="pt-32 pb-20 px-4 text-center min-h-screen max-w-md mx-auto space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-ink">Admin Access Required</h1>
        <p className="text-sm text-ink-muted">
          Sign in with the YATRIK administrator account (<code>admin@yatrik.in</code> / <code>Admin@123</code>) to manage inventory, bookings, users, and reviews.
        </p>
        <Link href="/auth?next=/admin" className="inline-block px-6 py-3 rounded-full bg-primary text-white text-sm font-bold">
          Sign In as Admin
        </Link>
      </div>
    );
  }

  if (!data) return null;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'bookings', label: `Bookings (${data.stats.totalBookings})` },
    { id: 'destinations', label: `Destinations (${data.stats.totalDestinations})` },
    { id: 'adventures', label: `Adventures (${data.stats.totalAdventures})` },
    { id: 'packages', label: `Packages (${data.stats.totalPackages})` },
    { id: 'stays', label: `Stays (${data.stats.totalStays})` },
    { id: 'rentals', label: `Rentals (${data.stats.totalVehicles})` },
    { id: 'users', label: `Users (${data.stats.totalUsers})` },
    { id: 'reviews', label: `Reviews (${data.stats.totalReviews})` },
    { id: 'messages', label: `Messages (${data.messages.length})` },
  ];

  const isCatalogTab = ['destinations', 'adventures', 'packages', 'stays', 'rentals'].includes(tab);

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-1">
            Operations Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
            YATRIK Admin Dashboard
          </h1>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-primary text-white'
                  : 'bg-white border border-slate-200 text-ink-muted hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { Icon: IndianRupee, label: 'Confirmed Revenue', val: formatINR(data.stats.totalRevenue) },
                { Icon: CalendarCheck, label: 'Total Bookings', val: String(data.stats.totalBookings) },
                { Icon: Users, label: 'Registered Users', val: String(data.stats.totalUsers) },
                { Icon: MapPin, label: 'Destinations Live', val: String(data.stats.totalDestinations) },
              ].map(({ Icon, label, val }) => (
                <div key={label} className="rounded-3xl bg-white border border-slate-200 p-6 shadow-card">
                  <div className="w-10 h-10 rounded-xl bg-primary-soft text-primary flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-2xl font-extrabold text-ink tabular-nums">{val}</p>
                  <p className="text-xs font-medium text-ink-muted mt-1">{label}</p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-card">
              <h2 className="text-lg font-bold text-ink mb-5">Revenue by Category (INR)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenueByType}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val: number) => formatINR(val)} />
                    <Bar dataKey="revenue" fill="#14532D" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* BOOKINGS */}
        {tab === 'bookings' && (
          <div className="rounded-3xl bg-white border border-slate-200 overflow-x-auto shadow-card">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-ink-subtle">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Traveller</th>
                  <th className="px-5 py-3.5">Experience</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-primary">{b.bookingCode}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{b.userName}</p>
                      <p className="text-xs text-ink-subtle">{b.userEmail}</p>
                    </td>
                    <td className="px-5 py-3.5">{b.itemTitle}</td>
                    <td className="px-5 py-3.5 font-bold tabular-nums">{formatINR(b.totalAmount)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${b.bookingStatus === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : b.bookingStatus === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                        {b.bookingStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 space-x-2 whitespace-nowrap">
                      {b.bookingStatus !== 'confirmed' && (
                        <button onClick={() => handleBookingStatus(b.id, 'confirmed')} className="text-xs font-bold text-emerald-700 hover:underline">Confirm</button>
                      )}
                      {b.bookingStatus !== 'cancelled' && (
                        <button onClick={() => handleBookingStatus(b.id, 'cancelled')} className="text-xs font-bold text-red-600 hover:underline">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* CATALOG CRUD TABS */}
        {isCatalogTab && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => handleQuickAdd(e, tab as 'destinations' | 'adventures' | 'packages' | 'stays' | 'rentals')}
              className="rounded-3xl bg-white border border-slate-200 p-5 shadow-card grid grid-cols-1 sm:grid-cols-[1.4fr_1fr_0.7fr_auto] gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Title / Name</label>
                <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`Add new ${tab.slice(0, -1)}…`} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Location / State</label>
                <input required value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="e.g. Spiti Valley, HP" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Price (₹)</label>
                <input type="number" required value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark">
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="rounded-3xl bg-white border border-slate-200 overflow-x-auto shadow-card">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-ink-subtle">
                  <tr>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(tab === 'destinations' ? data.destinations : tab === 'adventures' ? data.adventures : tab === 'packages' ? data.packages : tab === 'stays' ? data.accommodations : data.vehicles).map((raw) => {
                    const row = raw as unknown as Record<string, string | number>;
                    const title = String(row.name || row.title);
                    const loc = String(row.location || row.destinationName || row.state || '');
                    const price = Number(row.price ?? row.pricePerNight ?? row.pricePerDay ?? row.startingBudget ?? 0);
                    return (
                      <tr key={String(row.id)}>
                        <td className="px-5 py-3.5 font-semibold text-ink">{title}</td>
                        <td className="px-5 py-3.5 text-ink-muted">{loc}</td>
                        <td className="px-5 py-3.5 font-bold text-primary tabular-nums">{formatINR(price)}</td>
                        <td className="px-5 py-3.5">
                          <button
                            onClick={() => handleDelete(`/api/${tab}`, String(row.id), title)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="rounded-3xl bg-white border border-slate-200 overflow-x-auto shadow-card">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-ink-subtle">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-semibold text-ink">{u.name}</td>
                    <td className="px-5 py-3.5 text-ink-muted">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${u.role === 'admin' ? 'bg-primary-soft text-primary' : 'bg-slate-100 text-ink-muted'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-ink-subtle">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* REVIEWS */}
        {tab === 'reviews' && (
          <div className="space-y-3">
            {data.reviews.map((r) => (
              <div key={r.id} className="rounded-2xl bg-white border border-slate-200 p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-ink">{r.userName} • <span className="text-primary">{r.itemTitle}</span></p>
                  <p className="text-xs text-ink-subtle mt-0.5">Rating: {r.rating}/5 • {formatDate(r.createdAt)}</p>
                  <p className="text-sm text-ink-muted mt-2">{r.comment}</p>
                </div>
                <button
                  onClick={() => handleDelete('/api/reviews', r.id, 'review')}
                  className="text-xs font-semibold text-red-600 hover:underline shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        {/* MESSAGES */}
        {tab === 'messages' && (
          <div className="space-y-3">
            {data.messages.map((m) => (
              <div key={m.id} className="rounded-2xl bg-white border border-slate-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">{m.subject}</p>
                  <span className="text-xs text-ink-subtle">{formatDate(m.createdAt)}</span>
                </div>
                <p className="text-xs text-primary font-medium mt-0.5">{m.name} ({m.email})</p>
                <p className="text-sm text-ink-muted mt-2">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
