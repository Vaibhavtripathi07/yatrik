'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass,
  Menu,
  X,
  User as UserIcon,
  Heart,
  CalendarCheck,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/adventures', label: 'Adventures' },
  { href: '/packages', label: 'Packages' },
  { href: '/stays', label: 'Stays' },
  { href: '/rentals', label: 'Rentals' },
  { href: '/about', label: 'About Us' },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, wishlistIds } = useAuth();
  const { toast } = useToast();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const solid = scrolled || !isHome;

  const handleLogout = async () => {
    await logout();
    toast('Signed out successfully.', 'info');
    router.push('/');
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        solid
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm'
          : 'bg-gradient-to-b from-slate-950/60 to-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span
            className={cn(
              'inline-flex items-center justify-center w-9 h-9 rounded-xl transition-transform group-hover:scale-105',
              solid ? 'bg-primary text-white' : 'bg-white text-primary'
            )}
          >
            <Compass className="w-5 h-5" />
          </span>
          <div className="leading-none">
            <span
              className={cn(
                'block font-display text-xl font-extrabold tracking-tight',
                solid ? 'text-primary' : 'text-white'
              )}
            >
              YATRIK
            </span>
            <span
              className={cn(
                'block text-[9px] font-semibold uppercase tracking-[0.2em]',
                solid ? 'text-ink-subtle' : 'text-white/80'
              )}
            >
              Explore India
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap',
                  solid
                    ? active
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-ink-muted hover:text-primary hover:bg-slate-100'
                    : active
                    ? 'bg-white/20 text-white font-semibold'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/trip-planner"
            className={cn(
              'hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap',
              solid
                ? 'bg-accent-soft text-amber-900 hover:bg-accent hover:text-white'
                : 'bg-accent text-ink hover:bg-accent-dark hover:text-white shadow-md'
            )}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Planner
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className={cn(
                  'flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border text-sm font-semibold transition-all',
                  solid
                    ? 'border-slate-200 bg-white text-ink hover:border-primary/40'
                    : 'border-white/30 bg-white/15 backdrop-blur-sm text-white hover:bg-white/25'
                )}
              >
                <span className="w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center uppercase">
                  {user.name.slice(0, 1)}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-4 h-4 opacity-75" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-bold text-ink truncate">{user.name}</p>
                      <p className="text-xs text-ink-subtle truncate">{user.email}</p>
                      {user.role === 'admin' && (
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-primary-soft text-primary">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="py-1">
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-muted hover:bg-slate-50 hover:text-primary"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                      </Link>
                      <Link
                        href="/bookings"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink-muted hover:bg-slate-50 hover:text-primary"
                      >
                        <CalendarCheck className="w-4 h-4" />
                        My Bookings
                      </Link>
                      <Link
                        href="/wishlist"
                        className="flex items-center justify-between px-4 py-2 text-sm text-ink-muted hover:bg-slate-50 hover:text-primary"
                      >
                        <span className="flex items-center gap-2.5">
                          <Heart className="w-4 h-4" />
                          Wishlist
                        </span>
                        {wishlistIds.size > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-600 text-[11px] font-bold">
                            {wishlistIds.size}
                          </span>
                        )}
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-soft"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Dashboard
                        </Link>
                      )}
                    </div>
                    <div className="pt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              href="/auth"
              className={cn(
                'hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap',
                solid
                  ? 'bg-primary text-white hover:bg-primary-dark shadow-sm'
                  : 'bg-white text-primary hover:bg-slate-100 shadow-md'
              )}
            >
              <UserIcon className="w-4 h-4" />
              Login / Sign Up
            </Link>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className={cn(
              'xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors',
              solid
                ? 'text-ink hover:bg-slate-100'
                : 'text-white bg-white/15 hover:bg-white/25'
            )}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden bg-white border-b border-slate-200 shadow-lg overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'block px-4 py-2.5 rounded-xl text-sm font-medium',
                      active
                        ? 'bg-primary-soft text-primary font-semibold'
                        : 'text-ink-muted hover:bg-slate-50'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/trip-planner"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-accent-soft text-amber-900"
              >
                <Sparkles className="w-4 h-4" />
                AI Trip Planner
              </Link>
              <Link
                href="/contact"
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-ink-muted hover:bg-slate-50"
              >
                Contact Us
              </Link>
              {!user && (
                <Link
                  href="/auth"
                  className="block mt-2 text-center px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
