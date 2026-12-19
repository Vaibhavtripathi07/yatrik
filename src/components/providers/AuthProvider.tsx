'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicUser, WishlistItem } from '@/lib/types';

interface AuthContextValue {
  user: PublicUser | null;
  wishlistIds: Set<string>;
  loading: boolean;
  refreshUser: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: PublicUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist', { cache: 'no-store' });
      if (!res.ok) {
        setWishlistIds(new Set());
        return;
      }
      const data = (await res.json()) as { items?: WishlistItem[] };
      setWishlistIds(new Set((data.items || []).map((i) => `${i.itemType}:${i.itemId}`)));
    } catch {
      setWishlistIds(new Set());
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { user: PublicUser | null };
        setUser(data.user);
        if (data.user) {
          await refreshWishlist();
        } else {
          setWishlistIds(new Set());
        }
      } else {
        setUser(null);
        setWishlistIds(new Set());
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshWishlist]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setWishlistIds(new Set());
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, wishlistIds, loading, refreshUser, refreshWishlist, logout, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
