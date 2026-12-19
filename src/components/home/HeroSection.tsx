'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Search, Users, Sparkles, ShieldCheck, Compass } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';

const QUICK_PICKS = ['Manali', 'Goa', 'Rishikesh', 'Jaipur', 'Shillong', 'Leh'];

export function HeroSection() {
  const router = useRouter();
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [travellers, setTravellers] = useState('2');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (destination.trim()) params.set('q', destination.trim());
    if (date) params.set('date', date);
    if (travellers) params.set('travellers', travellers);
    router.push(`/destinations?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-20">
      {/* Background Photography */}
      <SmartImage
        src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=2000&q=85"
        alt="Indian Himalayas at sunrise"
        fallbackLabel="Explore Incredible India"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 hero-gradient" />

      {/* Decorative subtle glow */}
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[900px] h-[260px] rounded-full bg-accent/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold tracking-wide mb-6"
        >
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span>Discover India, One Journey at a Time</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.06] max-w-4xl mx-auto"
        >
          Your Next Adventure{' '}
          <span className="text-accent">Starts Here.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mt-5 text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed font-normal"
        >
          Explore India&apos;s most beautiful destinations, exciting adventures and unforgettable
          experiences — stays, packages, and rentals in one seamless trip.
        </motion.p>

        {/* Search Capsule */}
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.24 }}
          className="mt-10 max-w-4xl mx-auto glass-panel rounded-3xl lg:rounded-full p-2.5 shadow-glass border border-white/60 text-left"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1.1fr_0.9fr_auto] gap-2 items-center">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-slate-100/80 transition-colors">
              <MapPin className="w-5 h-5 text-primary shrink-0" />
              <div className="w-full min-w-0">
                <label
                  htmlFor="hero-dest"
                  className="block text-[10px] font-bold uppercase tracking-wider text-ink-subtle"
                >
                  Destination
                </label>
                <input
                  id="hero-dest"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Manali, Goa, Shillong, Leh…"
                  className="w-full bg-transparent text-sm font-semibold text-ink placeholder:text-slate-400 focus:outline-none truncate"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-slate-100/80 transition-colors lg:border-l lg:border-slate-200/80">
              <Calendar className="w-5 h-5 text-primary shrink-0" />
              <div className="w-full min-w-0">
                <label
                  htmlFor="hero-date"
                  className="block text-[10px] font-bold uppercase tracking-wider text-ink-subtle"
                >
                  Travel Dates
                </label>
                <input
                  id="hero-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-ink focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-slate-100/80 transition-colors lg:border-l lg:border-slate-200/80">
              <Users className="w-5 h-5 text-primary shrink-0" />
              <div className="w-full min-w-0">
                <label
                  htmlFor="hero-travellers"
                  className="block text-[10px] font-bold uppercase tracking-wider text-ink-subtle"
                >
                  Travellers
                </label>
                <select
                  id="hero-travellers"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-ink focus:outline-none cursor-pointer"
                >
                  <option value="1">1 Solo Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="3">3 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="6">6+ Group</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-7 py-4 rounded-2xl lg:rounded-full bg-primary hover:bg-accent text-white hover:text-ink font-bold text-sm shadow-md transition-all duration-200 shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Search</span>
            </button>
          </div>
        </motion.form>

        {/* Quick Picks */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2"
        >
          <span className="text-xs font-medium text-white/75 mr-1">Popular:</span>
          {QUICK_PICKS.map((place) => (
            <Link
              key={place}
              href={`/destinations/${place.toLowerCase()}`}
              className="px-3 py-1 rounded-full text-xs font-medium bg-white/15 hover:bg-white/25 text-white border border-white/20 backdrop-blur-sm transition-colors"
            >
              {place}
            </Link>
          ))}
        </motion.div>

        {/* Trust strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-12 inline-flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm font-medium text-white/90"
        >
          <span className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-accent" />
            26+ Curated Indian Destinations
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-secondary" />
            Verified Stays & Certified Pilots
          </span>
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Instant AI Itinerary Planner
          </span>
        </motion.div>
      </div>
    </section>
  );
}
