import Link from 'next/link';
import { Compass, Mail, Phone, MapPin, Instagram, Youtube, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0B2B18] text-white/85 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent text-ink">
                <Compass className="w-5 h-5" />
              </span>
              <div className="leading-none">
                <span className="block font-display text-2xl font-extrabold text-white tracking-tight">
                  YATRIK
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
                  Explore India, Your Way
                </span>
              </div>
            </Link>
            <p className="text-sm text-white/70 max-w-sm leading-relaxed">
              Discover India, One Journey at a Time. Your single trusted platform for
              curated destinations, certified adventures, verified stays, self-drive rentals,
              and intelligent trip planning.
            </p>
            <div className="mt-6 space-y-2 text-sm text-white/75">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-accent" /> hello@yatrik.in
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-accent" /> +91 80 4890 2200
              </p>
              <p className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-accent" /> Indiranagar, Bengaluru, India
              </p>
            </div>
            <div className="mt-6 flex items-center gap-3">
              {[
                { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
                { Icon: Twitter, label: 'Twitter', href: 'https://x.com' },
                { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-accent hover:text-ink flex items-center justify-center transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/destinations" className="hover:text-accent transition-colors">Explore Destinations</Link></li>
              <li><Link href="/adventures" className="hover:text-accent transition-colors">Adventure Activities</Link></li>
              <li><Link href="/packages" className="hover:text-accent transition-colors">Travel Packages</Link></li>
              <li><Link href="/stays" className="hover:text-accent transition-colors">Hotels & Hostels</Link></li>
              <li><Link href="/rentals" className="hover:text-accent transition-colors">Vehicle Rentals</Link></li>
              <li><Link href="/trip-planner" className="hover:text-accent transition-colors">AI Trip Planner</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li><Link href="/about" className="hover:text-accent transition-colors">About YATRIK</Link></li>
              <li><Link href="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
              <li><Link href="/contact?topic=partner" className="hover:text-accent transition-colors">Partner With Us</Link></li>
              <li><Link href="/dashboard" className="hover:text-accent transition-colors">Traveller Dashboard</Link></li>
              <li><Link href="/bookings" className="hover:text-accent transition-colors">My Bookings</Link></li>
              <li><Link href="/wishlist" className="hover:text-accent transition-colors">Saved Wishlist</Link></li>
            </ul>
          </div>

          {/* Legal & Popular */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Popular Regions
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75 mb-6">
              <li><Link href="/destinations?region=North%20India" className="hover:text-accent transition-colors">North India</Link></li>
              <li><Link href="/destinations?region=South%20India" className="hover:text-accent transition-colors">South India</Link></li>
              <li><Link href="/destinations?region=East%20India" className="hover:text-accent transition-colors">East & Northeast</Link></li>
              <li><Link href="/destinations?region=Central%20India" className="hover:text-accent transition-colors">Central India</Link></li>
              <li><Link href="/destinations?region=West%20India" className="hover:text-accent transition-colors">West India</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>© {new Date().getFullYear()} YATRIK Travel Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
