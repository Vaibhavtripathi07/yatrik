import Link from 'next/link';
import { Compass } from 'lucide-react';

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  onReset,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-3xl border border-dashed border-slate-300 bg-white">
      <div className="w-14 h-14 rounded-2xl bg-primary-soft text-primary flex items-center justify-center mb-4">
        <Compass className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-muted max-w-md">{description}</p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors"
        >
          Reset Filters
        </button>
      )}
      {actionHref && actionLabel && !onReset && (
        <Link
          href={actionHref}
          className="mt-5 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
