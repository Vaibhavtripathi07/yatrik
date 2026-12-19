'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Compass, Loader2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/providers/ToastProvider';

function AuthInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser, refreshWishlist } = useAuth();
  const { toast } = useToast();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const nextUrl = params.get('next') || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      if (mode === 'forgot') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not process request');
        setMessage(data.message);
        return;
      }

      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, city };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      setUser(data.user);
      await refreshWishlist();
      toast(
        mode === 'login' ? `Welcome back, ${data.user.name}!` : `Welcome to YATRIK, ${data.user.name}!`,
        'success'
      );
      router.push(data.user.role === 'admin' && !params.get('next') ? '/admin' : nextUrl);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-background px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-card p-8 space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center mx-auto mb-3">
            <Compass className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            {mode === 'login'
              ? 'Sign in to YATRIK'
              : mode === 'register'
              ? 'Create your traveller account'
              : 'Reset your password'}
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            {mode === 'login'
              ? 'Access your bookings, saved wishlist, and AI itineraries.'
              : mode === 'register'
              ? 'Start discovering India, one journey at a time.'
              : 'Enter your email to receive reset instructions.'}
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-slate-100 p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => { setMode('login'); setMessage(''); }}
            className={`py-2 rounded-full transition-colors ${mode === 'login' ? 'bg-white text-primary shadow-sm' : 'text-ink-muted'}`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setMessage(''); }}
            className={`py-2 rounded-full transition-colors ${mode === 'register' ? 'bg-white text-primary shadow-sm' : 'text-ink-muted'}`}
          >
            Sign Up
          </button>
        </div>

        {message && (
          <div className={`rounded-xl px-4 py-2.5 text-xs font-medium ${mode === 'forgot' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Kulkarni"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">City (Optional)</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Pune, Mumbai, Delhi…"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm transition-colors disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="space-y-3 text-center">
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Forgot password?
            </button>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-ink-muted text-left space-y-1">
              <p className="font-bold text-ink">Demo Accounts (Local Test Credentials):</p>
              <p>Traveller: <code>aarav@yatrik.in</code> / <code>Travel@123</code></p>
              <p>Admin: <code>admin@yatrik.in</code> / <code>Admin@123</code></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-ink-muted">Loading…</div>}>
      <AuthInner />
    </Suspense>
  );
}
