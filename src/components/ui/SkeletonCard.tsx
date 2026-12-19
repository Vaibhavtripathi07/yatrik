export function SkeletonCard() {
  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden animate-pulse">
      <div className="h-52 bg-slate-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-3 bg-slate-200 rounded w-1/2" />
        <div className="h-8 bg-slate-100 rounded-xl w-full mt-2" />
      </div>
    </div>
  );
}
