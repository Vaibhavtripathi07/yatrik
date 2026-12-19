import Link from 'next/link';
import { Sparkles, ArrowRight, Wand2 } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DestinationCard } from '@/components/cards/DestinationCard';
import { AdventureCard } from '@/components/cards/AdventureCard';
import { PackageCard } from '@/components/cards/PackageCard';
import { AccommodationCard } from '@/components/cards/AccommodationCard';
import { VehicleCard } from '@/components/cards/VehicleCard';
import { SmartImage } from '@/components/ui/SmartImage';
import { Reveal } from '@/components/ui/MotionPrimitives';
import { HeroSection } from '@/components/home/HeroSection';
import { readDb } from '@/lib/store';
import {
  ShieldCheck,
  Wallet,
  Compass,
  Zap,
  Building2,
  Map,
  Star,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const db = await readDb();

  // Order trending destinations to highlight the exact 10 requested in prompt
  const trendingOrder = [
    'manali',
    'goa',
    'rishikesh',
    'jaipur',
    'udaipur',
    'shillong',
    'srinagar',
    'cherrapunji',
    'ooty',
    'leh',
  ];
  const trendingDestinations = trendingOrder
    .map((slug) => db.destinations.find((d) => d.slug === slug))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const adventures = db.adventures.slice(0, 10);
  const packages = db.packages.slice(0, 6);
  const stays = db.accommodations.slice(0, 6);
  const vehicles = db.vehicles.slice(0, 6);
  const hiddenGems = db.destinations.filter((d) => d.isHiddenGem).slice(0, 4);
  const testimonials = db.reviews.slice(0, 6);

  return (
    <div className="bg-background">
      {/* 1. HERO */}
      <HeroSection />

      {/* 2. TRENDING DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Top Picks Across India"
            title="Trending Destinations"
            description="From snow-crowned Ladakh passes to turquoise Meghalaya rivers and royal Rajasthan lakes — start where travellers are heading right now."
            href="/destinations"
            linkLabel="Explore all 26+ destinations"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            {trendingDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* 3. AI TRIP PLANNER CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary via-[#0F4224] to-[#0B2616] text-white p-8 sm:p-12 lg:p-14 shadow-xl">
            <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-accent/20 blur-3xl pointer-events-none" />
            <div className="absolute left-1/3 bottom-0 w-72 h-72 rounded-full bg-secondary/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.3fr_0.9fr] gap-10 items-center">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-accent text-xs font-bold uppercase tracking-wider mb-5">
                  <Wand2 className="w-3.5 h-3.5" />
                  YATRIK AI Trip Planner
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                  Build a complete day-wise India itinerary in 10 seconds.
                </h2>
                <p className="mt-4 text-white/80 text-sm sm:text-base max-w-xl leading-relaxed">
                  Tell us your starting city, dates, budget, and travel vibe. We stitch together
                  places to visit, certified adventures, verified stays, local bike or car rentals,
                  and a realistic expense breakdown.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    href="/trip-planner"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-accent hover:bg-amber-400 text-ink font-bold text-sm shadow-lg transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    Plan My Trip Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/packages"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-all"
                  >
                    Or browse curated packages
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-3">
                {[
                  { day: 'Day 1', text: 'Arrive in Rishikesh • Camp Check-in & Ganga Aarti', cost: '₹2,600' },
                  { day: 'Day 2', text: '16 km White-Water Rafting • Beatles Ashram & Cafes', cost: '₹3,950' },
                  { day: 'Day 3', text: 'Sunrise Yoga • Cliff Walk & Return Journey', cost: '₹1,850' },
                ].map((item) => (
                  <div
                    key={item.day}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-accent">
                        {item.day}
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-white mt-0.5">{item.text}</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-200 tabular-nums shrink-0">
                      {item.cost}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 4. ADVENTURE EXPERIENCES */}
      <section className="bg-white py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Pure Adrenaline"
              title="Adventure Experiences"
              description="Certified pilots, IRF-trained river guides, and vetted gear across 10 thrilling adventure categories."
              href="/adventures"
              linkLabel="All adventures"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
              {adventures.map((adv) => (
                <AdventureCard key={adv.id} adventure={adv} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. POPULAR TRAVEL PACKAGES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Zero-Hassle Trips"
            title="Popular Travel Packages"
            description="Weekend getaways, couple escapes, family retreats, group expeditions, budget loops, and luxury holidays."
            href="/packages"
            linkLabel="Compare all packages"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* 6. ACCOMMODATIONS */}
      <section className="bg-slate-100/70 py-20 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Verified Comfort"
              title="Handpicked Stays"
              description="Social backpacker hostels, heritage hotels, plantation homestays, beachfront resorts, riverside camps, and cozy guest houses."
              href="/stays"
              linkLabel="Browse all stays"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stays.map((stay) => (
                <AccommodationCard key={stay.id} stay={stay} />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. VEHICLE RENTALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Ride Your Own Way"
            title="Self-Drive Vehicle Rentals"
            description="Royal Enfield cruisers, nimble bikes, automatic scooters, electric rides, city cars, and 4x4 SUVs ready at top hubs."
            href="/rentals"
            linkLabel="See full fleet"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} />
            ))}
          </div>
        </Reveal>
      </section>

      {/* 8. HIDDEN GEMS OF INDIA */}
      <section className="bg-[#0E2E1B] py-20 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Off The Beaten Path"
              title="Hidden Gems of India"
              description="Lesser-known valleys, medieval river towns, cliffside beaches, and ancient forests curated for curious travellers."
              href="/destinations?hidden=true"
              linkLabel="Discover hidden gems"
              light
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {hiddenGems.map((gem) => (
                <Link
                  key={gem.id}
                  href={`/destinations/${gem.slug}`}
                  className="group relative h-80 rounded-3xl overflow-hidden shadow-lg"
                >
                  <SmartImage
                    src={gem.image}
                    alt={gem.name}
                    fallbackLabel={gem.name}
                    className="w-full h-full transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-ink text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      {gem.state}
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-5 right-5">
                    <h3 className="text-xl font-bold text-white">{gem.name}</h3>
                    <p className="mt-1 text-xs text-white/80 line-clamp-2">{gem.tagline}</p>
                    <span className="inline-flex items-center gap-1 mt-3 text-xs font-bold text-accent group-hover:translate-x-1 transition-transform">
                      Explore Secret Spot <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. WHY CHOOSE YATRIK */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Built For Indian Travellers"
            title="Why Choose YATRIK?"
            description="Every detail of discovery, planning, safety, and booking unified into one transparent experience."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                Icon: Compass,
                title: 'All-in-one travel platform',
                desc: 'Discover destinations, book adventures, compare packages, reserve stays, and rent vehicles without tab overload.',
              },
              {
                Icon: ShieldCheck,
                title: 'Verified travel partners',
                desc: 'Every pilot, guide, homestay host, and vehicle hub passes safety checks and real traveller verification.',
              },
              {
                Icon: Wallet,
                title: 'Affordable travel packages',
                desc: 'Honest INR pricing with zero hidden fees, student-friendly hostels, and flexible group rates.',
              },
              {
                Icon: Zap,
                title: 'Easy booking experience',
                desc: 'Transparent estimates, instant booking summaries, add-on bundles, and secure backend verification.',
              },
              {
                Icon: Building2,
                title: 'Trusted accommodation',
                desc: 'Clean, reviewed rooms from Old Manali dorms to heritage lakeside havelis across every region of India.',
              },
              {
                Icon: Map,
                title: 'Local travel experiences',
                desc: 'Go beyond tourist checklists with root-bridge hikes, home-cooked Kodava meals, and regional storytellers.',
              },
            ].map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-card hover:shadow-card-hover transition-all"
              >
                <div className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* 10. TESTIMONIALS */}
      <section className="bg-white py-20 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Real Stories"
              title="Loved by Explorers Across India"
              description="Verified feedback from solo backpackers, couples, families, and road-trip crews."
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-3xl bg-background border border-slate-200/80 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-0.5 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < t.rating ? 'fill-accent text-accent' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-ink leading-relaxed">“{t.comment}”</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase">
                        {t.userName.slice(0, 1)}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">{t.userName}</p>
                        <p className="text-xs text-ink-subtle">{t.userCity || 'India'}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-primary truncate max-w-[130px]">
                      {t.itemTitle}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
