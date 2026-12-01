export function LabSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-12" role="status" aria-label="Loading Data Lab">
      <div className="shimmer h-[34rem] border border-line lg:col-span-7" />
      <div className="shimmer h-[34rem] border border-line lg:col-span-5" />
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted lg:col-span-12">booting lab… loading experiments</p>
    </div>
  );
}
