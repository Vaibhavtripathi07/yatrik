'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, ShieldCheck, Users, ArrowRight } from 'lucide-react';
import { calculateTaxes, daysBetween, formatINR } from '@/lib/utils';
import type { BookingItemType } from '@/lib/types';

interface BookingWidgetProps {
  itemType: BookingItemType;
  itemId: string;
  itemSlug: string;
  title: string;
  price: number;
  unitLabel: string;
  available: boolean;
  maxTravellers?: number;
  defaultDays?: number;
}

export function BookingWidget({
  itemType,
  itemSlug,
  title,
  price,
  unitLabel,
  available,
  maxTravellers = 12,
  defaultDays = 2,
}: BookingWidgetProps) {
  const router = useRouter();
  const today = new Date();
  const defaultStart = new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0];
  const defaultEnd = new Date(today.getTime() + (7 + defaultDays) * 86400000)
    .toISOString()
    .split('T')[0];

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [travellers, setTravellers] = useState(itemType === 'vehicle' ? 1 : 2);
  const [units, setUnits] = useState(1);

  const nightsOrDays = daysBetween(startDate, endDate);
  const baseSubtotal =
    itemType === 'package' || itemType === 'adventure'
      ? price * travellers
      : price * nightsOrDays * units;
  const taxes = calculateTaxes(baseSubtotal);
  const total = baseSubtotal + taxes;

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      type: itemType,
      slug: itemSlug,
      start: startDate,
      end: itemType === 'adventure' ? startDate : endDate,
      travellers: String(travellers),
      units: String(units),
    });
    router.push(`/checkout?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleProceed}
      className="sticky top-24 rounded-3xl bg-white border border-slate-200 shadow-card p-6 space-y-5"
    >
      <div className="flex items-end justify-between pb-4 border-b border-slate-100">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Starting from
          </p>
          <p className="text-3xl font-extrabold text-primary tabular-nums mt-0.5">
            {formatINR(price)}
            <span className="text-sm font-normal text-ink-subtle"> / {unitLabel}</span>
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {available ? 'Instant Booking' : 'Unavailable'}
        </span>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-ink mb-1.5">
            <Calendar className="w-3.5 h-3.5 inline mr-1 text-primary" />
            {itemType === 'adventure' ? 'Activity Date' : 'Start Date'}
          </label>
          <input
            type="date"
            required
            min={new Date().toISOString().split('T')[0]}
            value={startDate}
            onChange={(e) => {
              const val = e.target.value;
              setStartDate(val);
              if (val > endDate) setEndDate(val);
            }}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        {itemType !== 'adventure' && itemType !== 'package' && (
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              <Calendar className="w-3.5 h-3.5 inline mr-1 text-primary" />
              {itemType === 'accommodation' ? 'Check-out Date' : 'Return Date'}
            </label>
            <input
              type="date"
              required
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              <Users className="w-3.5 h-3.5 inline mr-1 text-primary" />
              Travellers
            </label>
            <input
              type="number"
              min={1}
              max={maxTravellers}
              value={travellers}
              onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          {(itemType === 'accommodation' || itemType === 'vehicle') && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                {itemType === 'accommodation' ? 'Rooms' : 'Vehicles'}
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={units}
                onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          )}
        </div>
      </div>

      {/* Price breakdown */}
      <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-sm">
        <div className="flex justify-between text-ink-muted">
          <span>
            {itemType === 'package' || itemType === 'adventure'
              ? `${formatINR(price)} × ${travellers} traveller${travellers > 1 ? 's' : ''}`
              : `${formatINR(price)} × ${nightsOrDays} day${nightsOrDays > 1 ? 's' : ''} × ${units}`}
          </span>
          <span className="font-semibold text-ink tabular-nums">{formatINR(baseSubtotal)}</span>
        </div>
        <div className="flex justify-between text-ink-muted">
          <span>Taxes & GST (5%)</span>
          <span className="font-semibold text-ink tabular-nums">{formatINR(taxes)}</span>
        </div>
        <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-extrabold text-ink">
          <span>Total Estimate</span>
          <span className="text-primary tabular-nums">{formatINR(total)}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={!available}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50"
      >
        <span>Continue to Booking</span>
        <ArrowRight className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-2 text-xs text-ink-subtle pt-1">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p>
          Secure booking for <strong className="text-ink">{title}</strong> with Razorpay test-mode
          verification. Add stays or rental vehicles on the next step.
        </p>
      </div>
    </form>
  );
}
