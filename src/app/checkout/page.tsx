'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Calendar,
  Users,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { SmartImage } from '@/components/ui/SmartImage';
import { calculateTaxes, daysBetween, formatINR } from '@/lib/utils';
import type { Accommodation, Adventure, Booking, BookingItemType, TravelPackage, Vehicle } from '@/lib/types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

interface CheckoutItem {
  type: BookingItemType;
  id: string;
  slug: string;
  title: string;
  location: string;
  image: string;
  price: number;
  unitLabel: string;
}

function CheckoutInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const itemType = (params.get('type') || 'package') as BookingItemType;
  const slug = params.get('slug') || '';
  const initialStart = params.get('start') || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const initialEnd = params.get('end') || new Date(Date.now() + 9 * 86400000).toISOString().split('T')[0];
  const initialTravellers = Number(params.get('travellers')) || 2;
  const initialUnits = Number(params.get('units')) || 1;

  const [item, setItem] = useState<CheckoutItem | null>(null);
  const [addonStays, setAddonStays] = useState<Accommodation[]>([]);
  const [addonVehicles, setAddonVehicles] = useState<Vehicle[]>([]);
  const [selectedStayId, setSelectedStayId] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [loadingItem, setLoadingItem] = useState(true);

  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd);
  const [travellers, setTravellers] = useState(initialTravellers);
  const [units, setUnits] = useState(initialUnits);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const [processing, setProcessing] = useState(false);
  const [pendingBooking, setPendingBooking] = useState<{
    booking: Booking;
    order: { orderId: string; amount: number; currency: string; mode: 'razorpay_live_test' | 'simulated_test'; keyId: string | null };
  } | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    if (user) {
      setUserName((prev) => prev || user.name);
      setUserEmail((prev) => prev || user.email);
      setUserPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    async function load() {
      setLoadingItem(true);
      try {
        const endpointMap: Record<BookingItemType, string> = {
          package: '/api/packages',
          adventure: '/api/adventures',
          accommodation: '/api/stays',
          vehicle: '/api/rentals',
        };
        const [itemRes, staysRes, vehRes] = await Promise.all([
          fetch(`${endpointMap[itemType]}/${encodeURIComponent(slug)}`),
          fetch('/api/stays'),
          fetch('/api/rentals'),
        ]);
        if (itemRes.ok) {
          const data = await itemRes.json();
          const raw = data.item;
          if (itemType === 'package') {
            const p = raw as TravelPackage;
            setItem({ type: 'package', id: p.id, slug: p.slug, title: p.title, location: `${p.destinationName}, ${p.state}`, image: p.image, price: p.price, unitLabel: 'person' });
          } else if (itemType === 'adventure') {
            const a = raw as Adventure;
            setItem({ type: 'adventure', id: a.id, slug: a.slug, title: a.title, location: a.location, image: a.image, price: a.price, unitLabel: 'person' });
          } else if (itemType === 'accommodation') {
            const s = raw as Accommodation;
            setItem({ type: 'accommodation', id: s.id, slug: s.slug, title: s.name, location: s.location, image: s.image, price: s.pricePerNight, unitLabel: 'night' });
          } else {
            const v = raw as Vehicle;
            setItem({ type: 'vehicle', id: v.id, slug: v.slug, title: v.name, location: v.location, image: v.image, price: v.pricePerDay, unitLabel: 'day' });
          }
        }
        if (staysRes.ok) {
          const s = (await staysRes.json()) as { items: Accommodation[] };
          setAddonStays(s.items.slice(0, 4));
        }
        if (vehRes.ok) {
          const v = (await vehRes.json()) as { items: Vehicle[] };
          setAddonVehicles(v.items.slice(0, 4));
        }
      } finally {
        setLoadingItem(false);
      }
    }
    if (slug) load();
    else setLoadingItem(false);
  }, [itemType, slug]);

  const durationDays = daysBetween(startDate, endDate);
  const baseSubtotal = item
    ? itemType === 'package' || itemType === 'adventure'
      ? item.price * travellers
      : item.price * durationDays * units
    : 0;
  const selectedStay = addonStays.find((s) => s.id === selectedStayId);
  const selectedVehicle = addonVehicles.find((v) => v.id === selectedVehicleId);
  const stayAddonCost = selectedStay ? selectedStay.pricePerNight * durationDays : 0;
  const vehicleAddonCost = selectedVehicle ? selectedVehicle.pricePerDay * durationDays : 0;
  const subtotal = baseSubtotal + stayAddonCost + vehicleAddonCost;
  const taxes = calculateTaxes(subtotal);
  const total = subtotal + taxes;

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (!user) {
      toast('Please sign in to confirm your booking.', 'info');
      router.push(`/auth?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    if (!item) return;

    setProcessing(true);
    try {
      const addons = [
        ...(selectedStay ? [{ type: 'accommodation' as const, itemId: selectedStay.id, units: 1 }] : []),
        ...(selectedVehicle ? [{ type: 'vehicle' as const, itemId: selectedVehicle.id, units: 1 }] : []),
      ];

      const res = await fetch('/api/bookings/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: item.type,
          itemId: item.id,
          startDate,
          endDate,
          travellers,
          units,
          userName,
          userEmail,
          userPhone,
          specialRequests,
          addons,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not initiate booking order.');

      setPendingBooking({ booking: data.booking, order: data.order });
      toast('Order created! Complete Razorpay test-mode verification below.', 'info');
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to start booking.');
    } finally {
      setProcessing(false);
    }
  };

  const handleVerifySimulated = async (simulateFail = false) => {
    if (!pendingBooking) return;
    setProcessing(true);
    setPaymentError('');
    try {
      const res = await fetch('/api/bookings/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: pendingBooking.booking.id,
          orderId: pendingBooking.order.orderId,
          paymentId: `pay_sim_${Date.now().toString(36)}`,
          simulateFail,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        throw new Error(data.error || 'Payment verification failed.');
      }
      setConfirmedBooking(data.booking);
      setPendingBooking(null);
      toast(`Booking ${data.booking.bookingCode} confirmed!`, 'success');
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setProcessing(false);
    }
  };

  if (loadingItem || authLoading) {
    return (
      <div className="pt-32 pb-20 flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (confirmedBooking) {
    return (
      <div className="pt-28 pb-20 bg-background min-h-screen px-4">
        <div className="max-w-xl mx-auto rounded-3xl bg-white border border-emerald-200 shadow-card p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Booking Confirmed & Verified
            </p>
            <h1 className="font-display text-3xl font-extrabold text-ink mt-1">
              Pack Your Bags, {confirmedBooking.userName.split(' ')[0]}!
            </h1>
            <p className="text-sm text-ink-muted mt-2">
              Reference Code:{' '}
              <span className="font-mono font-bold text-primary">{confirmedBooking.bookingCode}</span>
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-subtle">Experience</span>
              <span className="font-semibold text-ink">{confirmedBooking.itemTitle}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-subtle">Dates</span>
              <span className="font-semibold text-ink">
                {confirmedBooking.startDate} → {confirmedBooking.endDate}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-subtle">Payment ID</span>
              <span className="font-mono text-xs text-ink">{confirmedBooking.paymentId}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 font-extrabold text-primary">
              <span>Total Paid (Test Mode)</span>
              <span className="tabular-nums">{formatINR(confirmedBooking.totalAmount)}</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <Link href="/bookings" className="px-6 py-3 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark">
              View My Bookings
            </Link>
            <Link href="/" className="px-6 py-3 rounded-full border border-slate-300 text-ink text-sm font-semibold hover:bg-slate-50">
              Explore More
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="pt-32 pb-20 text-center px-4 min-h-screen">
        <h1 className="text-2xl font-bold text-ink">No item selected for checkout</h1>
        <p className="text-sm text-ink-muted mt-2">Choose any package, adventure, stay, or rental vehicle to begin booking.</p>
        <Link href="/packages" className="inline-block mt-6 px-6 py-3 rounded-full bg-primary text-white text-sm font-bold">
          Browse Packages
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> Continue Exploring
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink">
          Review & Confirm Booking
        </h1>

        {paymentError && (
          <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{paymentError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] gap-8 items-start">
          {!pendingBooking ? (
            <form onSubmit={handleCreateOrder} className="space-y-6">
              {!user && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 flex items-center justify-between gap-4">
                  <span>Please sign in to complete your booking and save it to My Bookings.</span>
                  <Link
                    href={`/auth?next=${encodeURIComponent('/checkout?' + params.toString())}`}
                    className="px-4 py-2 rounded-full bg-primary text-white text-xs font-bold shrink-0"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="text-lg font-bold text-ink">1. Trip Dates & Group Size</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      <Calendar className="w-3.5 h-3.5 inline mr-1 text-primary" /> Start Date
                    </label>
                    <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      <Calendar className="w-3.5 h-3.5 inline mr-1 text-primary" /> End Date
                    </label>
                    <input type="date" required min={startDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      <Users className="w-3.5 h-3.5 inline mr-1 text-primary" /> Travellers
                    </label>
                    <input type="number" min={1} max={20} value={travellers} onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                </div>
                {(itemType === 'accommodation' || itemType === 'vehicle') && (
                  <div className="max-w-xs">
                    <label className="block text-xs font-semibold text-ink mb-1">
                      {itemType === 'accommodation' ? 'Number of Rooms' : 'Number of Vehicles'}
                    </label>
                    <input type="number" min={1} max={5} value={units} onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                  </div>
                )}
              </div>

              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="text-lg font-bold text-ink">2. Traveller Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
                    <input type="text" required value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">Phone Number</label>
                    <input type="tel" required placeholder="+91 98XXX XXXXX" value={userPhone} onChange={(e) => setUserPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Email for Confirmation</label>
                  <input type="email" required value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Special Requests (Optional)</label>
                  <textarea rows={2} value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} placeholder="Airport pickup time, dietary preferences, helmet size…" className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm" />
                </div>
              </div>

              {/* Optional Trip Add-ons */}
              <div className="rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
                <h2 className="text-lg font-bold text-ink">3. Optional Add-Ons (Bundle & Save)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {itemType !== 'accommodation' && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Add Stay</label>
                      <select value={selectedStayId} onChange={(e) => setSelectedStayId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                        <option value="">No stay add-on</option>
                        {addonStays.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({formatINR(s.pricePerNight)}/night)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {itemType !== 'vehicle' && (
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Add Rental Vehicle</label>
                      <select value={selectedVehicleId} onChange={(e) => setSelectedVehicleId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white">
                        <option value="">No rental vehicle</option>
                        {addonVehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} ({formatINR(v.pricePerDay)}/day)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm shadow-lg transition-all disabled:opacity-60"
              >
                {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CreditCard className="w-4 h-4" />}
                Proceed to Payment Verification ({formatINR(total)})
              </button>
            </form>
          ) : (
            <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2 text-primary font-bold">
                <ShieldCheck className="w-5 h-5" />
                <span>Razorpay Test-Mode Payment Verification</span>
              </div>
              <p className="text-sm text-ink-muted">
                Order <span className="font-mono font-semibold text-ink">{pendingBooking.order.orderId}</span> has been securely created on the server for{' '}
                <strong className="text-ink">{formatINR(pendingBooking.booking.totalAmount)}</strong>.
              </p>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-ink-muted space-y-1">
                <p className="font-semibold text-ink">
                  Mode: {pendingBooking.order.mode === 'razorpay_live_test' ? 'Razorpay Live Test API' : 'Local Test-Mode Sandbox (No RAZORPAY_KEY_ID configured)'}
                </p>
                <p>
                  Bookings are strictly kept in <strong>pending</strong> status until the backend verifies the payment response.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleVerifySimulated(false)}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm transition-colors disabled:opacity-60"
                >
                  {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  Complete Test Payment
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleVerifySimulated(true)}
                  className="px-5 py-3.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-sm transition-colors"
                >
                  Simulate Decline
                </button>
              </div>
            </div>
          )}

          {/* Summary Card */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-4 sticky top-24">
            <div className="flex gap-3.5 items-center pb-4 border-b border-slate-100">
              <SmartImage src={item.image} alt={item.title} className="w-20 h-20 rounded-2xl shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-primary-soft px-2 py-0.5 rounded-full">
                  {item.type}
                </span>
                <h3 className="text-base font-bold text-ink mt-1 leading-snug">{item.title}</h3>
                <p className="text-xs text-ink-subtle mt-0.5">{item.location}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Base Fare</span>
                <span className="font-semibold text-ink tabular-nums">{formatINR(baseSubtotal)}</span>
              </div>
              {stayAddonCost > 0 && (
                <div className="flex justify-between text-ink-muted">
                  <span>Stay Add-on</span>
                  <span className="font-semibold text-ink tabular-nums">{formatINR(stayAddonCost)}</span>
                </div>
              )}
              {vehicleAddonCost > 0 && (
                <div className="flex justify-between text-ink-muted">
                  <span>Vehicle Add-on</span>
                  <span className="font-semibold text-ink tabular-nums">{formatINR(vehicleAddonCost)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <span>GST & Platform Fee (5%)</span>
                <span className="font-semibold text-ink tabular-nums">{formatINR(taxes)}</span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between text-lg font-extrabold text-ink">
                <span>Total Amount</span>
                <span className="text-primary tabular-nums">{formatINR(total)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2 text-xs text-ink-subtle pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Prices are recalculated authoritatively on the YATRIK backend before payment order creation.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-ink-muted">Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
