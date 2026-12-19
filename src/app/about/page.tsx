import Link from 'next/link';
import { Compass, Heart, Map, ShieldCheck, Users, Sparkles } from 'lucide-react';
import { SmartImage } from '@/components/ui/SmartImage';

export default function AboutPage() {
  return (
    <div className="pt-28 pb-20 bg-background min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary mb-2">
              About YATRIK
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-ink leading-tight">
              Reimagining How India Explores India.
            </h1>
            <p className="mt-5 text-base text-ink-muted leading-relaxed">
              YATRIK was built from a simple frustration: planning a single Indian trip shouldn’t require juggling six different apps for destination research, adventure safety, verified homestays, bike rentals, and day-wise itineraries.
            </p>
            <p className="mt-3 text-base text-ink-muted leading-relaxed">
              We unite curated discovery with transparent bookings across 26+ regions — from Ladakh passes and Meghalaya root bridges to quiet heritage towns in Madhya Pradesh and coastal coves along the Konkan belt.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/destinations" className="px-6 py-3 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary-dark">
                Explore Destinations
              </Link>
              <Link href="/contact" className="px-6 py-3 rounded-full border border-slate-300 text-ink text-sm font-semibold hover:bg-white">
                Partner With Us
              </Link>
            </div>
          </div>
          <div className="relative h-96 rounded-[2rem] overflow-hidden shadow-xl">
            <SmartImage
              src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=80"
              alt="Travellers overlooking misty mountains"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { num: '26+', label: 'Indian Destinations' },
            { num: '10+', label: 'Certified Adventure Sports' },
            { num: '50,000+', label: 'Happy Explorers' },
            { num: '4.8/5', label: 'Average Trip Rating' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-3xl bg-white border border-slate-200 p-6 text-center shadow-card">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-primary tabular-nums">{stat.num}</p>
              <p className="text-xs sm:text-sm font-medium text-ink-muted mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { Icon: ShieldCheck, title: 'Safety & Trust First', desc: 'Every activity operator and stay partner goes through verification before appearing on YATRIK.' },
            { Icon: Heart, title: 'Local-First Economy', desc: 'We champion Khasi homestays, Kodava planters, independent mountain guides, and boutique regional fleets.' },
            { Icon: Sparkles, title: 'Smart Trip Design', desc: 'Our AI Trip Planner combines real catalog pricing and regional routing to eliminate guesswork.' },
            { Icon: Compass, title: 'Transparent Pricing', desc: 'Clear INR breakdowns with zero surprise platform surcharges at checkout.' },
            { Icon: Map, title: 'Beyond the Usual', desc: 'Dedicated Hidden Gems curation highlights serene towns like Orchha, Pachmarhi, Gokarna, and Cherrapunji.' },
            { Icon: Users, title: 'For Every Traveller', desc: 'Solo backpackers, honeymoon couples, family squads, and large road-trip groups all feel right at home.' },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="rounded-3xl bg-white border border-slate-200 p-6">
              <div className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-ink">{title}</h2>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
