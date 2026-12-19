'use client';

import { useState } from 'react';
import { Mountain } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SmartImage({ src, alt, className, fallbackLabel }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-primary via-emerald-800 to-slate-900 text-white/90 p-4 text-center',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Mountain className="w-8 h-8 mb-2 text-accent" />
        <span className="text-xs font-medium tracking-wide uppercase opacity-90">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('object-cover', className)}
    />
  );
}
