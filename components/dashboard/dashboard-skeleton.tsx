function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl border border-border bg-surface motion-safe:animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-8">
      <span className="sr-only">Loading your dashboard...</span>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-40 rounded-md" />
          <SkeletonBlock className="h-9 w-56 rounded-lg" />
          <SkeletonBlock className="h-4 w-full max-w-md rounded-md" />
        </div>

        <div className="flex gap-3">
          <SkeletonBlock className="h-11 w-32 rounded-lg" />
          <SkeletonBlock className="h-11 w-28 rounded-lg" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonBlock className="h-60 lg:col-span-2" />
        <SkeletonBlock className="h-60" />
      </div>

      <SkeletonBlock className="h-20" />

      <div className="grid gap-4 lg:grid-cols-3">
        <SkeletonBlock className="h-52" />
        <SkeletonBlock className="h-52 lg:col-span-2" />
      </div>

      <SkeletonBlock className="h-64" />

      <div className="space-y-4">
        <SkeletonBlock className="h-6 w-40 rounded-md" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonBlock key={index} className="h-32 rounded-xl" />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <SkeletonBlock className="h-6 w-44 rounded-md" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <SkeletonBlock key={index} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>

      <SkeletonBlock className="h-64 rounded-xl" />
    </div>
  );
}
