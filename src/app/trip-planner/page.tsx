'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Sparkles,
  Calendar,
  MapPin,
  Users,
  Wallet,
  Compass,
  Hotel,
  Bike,
  CheckCircle2,
  AlertTriangle,
  Wand2,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { useToast } from '@/components/providers/ToastProvider';
import type { TripPlan } from '@/lib/types';

const PREFERENCES = [
  'Adventure',
  'Nature & Views',
  'Heritage & Culture',
  'Cafes & Food',
  'Beaches',
  'Spiritual',
  'Photography',
  'Slow Travel',
];

function TripPlannerInner() {
  const params = useSearchParams();
  const { toast } = useToast();
  const [startingCity, setStartingCity] = useState('Delhi');
  const [destination, setDestination] = useState(params.get('destination') || 'Manali');
  const [startDate, setStartDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [days, setDays] = useState(4);
  const [travellers, setTravellers] = useState(2);
  const [totalBudget, setTotalBudget] = useState(25000);
  const [preferences, setPreferences] = useState<string[]>(['Adventure', 'Nature & Views']);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<TripPlan | null>(null);

  const togglePref = (pref: string) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/trip-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingCity,
          destination,
          startDate,
          days,
          travellers,
          totalBudget,
          preferences,
        }),
      });
      const data = (await res.json()) as { plan?: TripPlan; error?: string };
      if (!res.ok || !data.plan) throw new Error(data.error || 'Failed to generate trip plan');
      setPlan(data.plan);
      toast(`Itinerary ready for ${data.plan.destination}!`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Something went wrong', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-soft text-amber-900 text-xs font-bold mb-3">
            <Wand2 className="w-3.5 h-3.5" />
            AI-Powered India Trip Architect
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-ink">
            Plan Your Entire Trip in Seconds
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Get a complete day-wise itinerary, must-visit spots, adventures, stays, transport guidance, and a realistic budget breakdown.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.3fr] gap-8 items-start">
          {/* Input Form */}
          <form
            onSubmit={handleGenerate}
            className="rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-5 sticky top-24"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Starting City</label>
                <input
                  type="text"
                  required
                  value={startingCity}
                  onChange={(e) => setStartingCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Destination</label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Manali, Goa, Shillong…"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-primary" />
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  Number of Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Math.min(10, Number(e.target.value) || 3)))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  <Users className="w-3.5 h-3.5 inline mr-1 text-primary" />
                  Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={travellers}
                  onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">
                  <Wallet className="w-3.5 h-3.5 inline mr-1 text-primary" />
                  Total Budget (₹)
                </label>
                <input
                  type="number"
                  min={2000}
                  step={1000}
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(Math.max(2000, Number(e.target.value) || 5000))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-2">
                Travel Preferences
              </label>
              <div className="flex flex-wrap gap-2">
                {PREFERENCES.map((pref) => {
                  const active = preferences.includes(pref);
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => togglePref(pref)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-primary text-white'
                          : 'bg-slate-100 text-ink-muted hover:bg-slate-200'
                      }`}
                    >
                      {pref}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-primary hover:bg-accent text-white hover:text-ink font-bold text-sm shadow-md transition-all disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Crafting your itinerary…
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Itinerary
                </>
              )}
            </button>
          </form>

          {/* Itinerary Output */}
          <div>
            {!plan ? (
              <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mx-auto mb-4">
                  <Compass className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold text-ink">Your custom itinerary will appear here</h2>
                <p className="mt-2 text-sm text-ink-muted max-w-md mx-auto">
                  Pick your destination, days, budget, and travel style on the left, then click Generate Itinerary to receive a smart day-by-day plan.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Summary Banner */}
                <div className="rounded-3xl bg-primary text-white p-6 sm:p-8 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-accent">
                      <Sparkles className="w-3.5 h-3.5" />
                      {plan.source === 'ai' ? 'AI Generated' : 'YATRIK Smart Engine'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        plan.expenseBreakdown.withinBudget
                          ? 'bg-emerald-400/20 text-emerald-100'
                          : 'bg-amber-400/25 text-amber-100'
                      }`}
                    >
                      {plan.expenseBreakdown.withinBudget ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Within Budget
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5" /> Slightly Above Budget
                        </>
                      )}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    {plan.days}-Day {plan.destination} Escape
                  </h2>
                  <p className="text-xs text-white/75 mt-1">
                    From {plan.startingCity} • {plan.travellers} traveller{plan.travellers > 1 ? 's' : ''} • Starting {plan.startDate}
                  </p>
                  <p className="mt-4 text-sm text-white/90 leading-relaxed">{plan.summary}</p>
                </div>

                {/* Day-wise Cards */}
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-ink">Day-Wise Itinerary</h3>
                  {plan.itinerary.map((day) => (
                    <div key={day.day} className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-card">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3">
                          <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex flex-col items-center justify-center shrink-0">
                            <span className="text-[10px] font-bold uppercase">Day</span>
                            <span className="text-lg font-extrabold leading-none">{day.day}</span>
                          </span>
                          <h4 className="text-base sm:text-lg font-bold text-ink">{day.title}</h4>
                        </div>
                        <span className="text-xs font-bold text-primary bg-primary-soft px-3 py-1 rounded-full tabular-nums shrink-0">
                          ~{formatINR(day.estimatedDayCost)}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                        <div className="rounded-2xl bg-slate-50 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-accent-dark mb-1">Morning</p>
                          <p className="text-ink-muted leading-relaxed text-xs sm:text-sm">{day.morning}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-secondary-dark mb-1">Afternoon</p>
                          <p className="text-ink-muted leading-relaxed text-xs sm:text-sm">{day.afternoon}</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 p-3.5">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-primary mb-1">Evening</p>
                          <p className="text-ink-muted leading-relaxed text-xs sm:text-sm">{day.evening}</p>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-ink-subtle italic">Tip: {day.stayTip}</p>
                    </div>
                  ))}
                </div>

                {/* Recommendations Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                    <h4 className="font-bold text-ink flex items-center gap-2">
                      <Hotel className="w-4 h-4 text-primary" /> Suggested Stays
                    </h4>
                    <div className="space-y-2">
                      {plan.suggestedStays.map((s) => (
                        <div key={s.name} className="flex items-center justify-between text-sm bg-slate-50 rounded-xl p-3">
                          <div>
                            <p className="font-semibold text-ink">{s.name}</p>
                            <p className="text-xs text-ink-subtle">{s.category}</p>
                          </div>
                          <span className="font-bold text-primary tabular-nums text-xs">
                            {formatINR(s.pricePerNight)}/night
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                    <h4 className="font-bold text-ink flex items-center gap-2">
                      <Compass className="w-4 h-4 text-accent-dark" /> Recommended Adventures
                    </h4>
                    <div className="space-y-2">
                      {plan.recommendedAdventures.map((a) => (
                        <div key={a.title} className="flex items-center justify-between text-sm bg-slate-50 rounded-xl p-3">
                          <div>
                            <p className="font-semibold text-ink">{a.title}</p>
                            <p className="text-xs text-ink-subtle">{a.duration}</p>
                          </div>
                          <span className="font-bold text-primary tabular-nums text-xs">
                            {formatINR(a.price)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Transport & Budget */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
                    <h4 className="font-bold text-ink flex items-center gap-2">
                      <Bike className="w-4 h-4 text-primary" /> Transport Advice
                    </h4>
                    <p className="text-sm text-ink-muted">
                      <strong className="text-ink">Reaching {plan.destination}:</strong>{' '}
                      {plan.transportRecommendation.toDestination}
                    </p>
                    <p className="text-sm text-ink-muted">
                      <strong className="text-ink">Local Rental:</strong>{' '}
                      {plan.transportRecommendation.localRental}
                    </p>
                    <Link
                      href="/rentals"
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-accent-dark"
                    >
                      Browse available vehicles <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-2.5">
                    <h4 className="font-bold text-ink flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 text-primary" /> Estimated Expenses
                    </h4>
                    {[
                      { label: 'Accommodation', val: plan.expenseBreakdown.stay },
                      { label: 'Transport & Rentals', val: plan.expenseBreakdown.transport },
                      { label: 'Food & Cafes', val: plan.expenseBreakdown.food },
                      { label: 'Adventures & Entries', val: plan.expenseBreakdown.activities },
                      { label: 'Miscellaneous Buffer', val: plan.expenseBreakdown.misc },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between text-sm text-ink-muted">
                        <span>{row.label}</span>
                        <span className="font-semibold text-ink tabular-nums">{formatINR(row.val)}</span>
                      </div>
                    ))}
                    <div className="pt-2.5 border-t border-slate-200 flex justify-between text-base font-extrabold text-ink">
                      <span>Estimated Total</span>
                      <span className="text-primary tabular-nums">{formatINR(plan.expenseBreakdown.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TripPlannerPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-ink-muted">Loading AI Trip Planner…</div>}>
      <TripPlannerInner />
    </Suspense>
  );
}
