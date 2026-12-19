import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  light?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'Explore all',
  className,
  light = false,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p
            className={cn(
              'text-xs font-bold uppercase tracking-[0.18em] mb-2',
              light ? 'text-accent' : 'text-primary'
            )}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            'text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight',
            light ? 'text-white' : 'text-ink'
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              'mt-2.5 text-sm sm:text-base leading-relaxed',
              light ? 'text-white/75' : 'text-ink-muted'
            )}
          >
            {description}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className={cn(
            'inline-flex items-center gap-2 text-sm font-semibold group shrink-0 transition-colors',
            light
              ? 'text-white hover:text-accent'
              : 'text-primary hover:text-accent-dark'
          )}
        >
          <span>{linkLabel}</span>
          <span
            className={cn(
              'inline-flex items-center justify-center w-8 h-8 rounded-full transition-transform group-hover:translate-x-1',
              light ? 'bg-white/10' : 'bg-primary-soft'
            )}
          >
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      )}
    </div>
  );
}
