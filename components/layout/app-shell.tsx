import { Suspense } from "react";
import { Search } from "lucide-react";

import { AppNav } from "@/components/layout/app-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type AppShellProps = {
  children: React.ReactNode;
};

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-xl bg-border motion-safe:animate-pulse motion-reduce:animate-none ${className}`}
    />
  );
}

function PageLoading() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-7">
      <span className="sr-only">Loading page content...</span>

      {/* Page heading */}
      <div className="space-y-3">
        <SkeletonBlock className="h-7 w-48" />
        <SkeletonBlock className="h-4 w-full max-w-md" />
      </div>

      {/* Main content */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SkeletonBlock className="h-28" />
        <SkeletonBlock className="h-28" />
        <SkeletonBlock className="h-28 sm:col-span-2 lg:col-span-1" />
      </div>

      {/* Content section */}
      <div className="space-y-3">
        <SkeletonBlock className="h-6 w-36" />
        <SkeletonBlock className="h-24 w-full" />
        <SkeletonBlock className="h-24 w-full" />
      </div>
    </div>
  );
}

function GlobalToolbar() {
  return (
    <header className="sticky top-0 z-20 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur sm:px-6">
      {/* Search */}
      <form action="/search" role="search" className="relative w-full max-w-md">
        <label htmlFor="site-search" className="sr-only">
          Search topics and exams
        </label>

        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
        />

        <input
          id="site-search"
          name="q"
          type="search"
          placeholder="Search topics and exams..."
          autoComplete="off"
          className="
            h-10 w-full rounded-lg
            border border-border
            bg-background
            pl-10 pr-4
            text-sm text-foreground
            placeholder:text-muted
            transition-colors
            hover:border-muted
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-accent
          "
        />
      </form>

      {/* Global actions */}
      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
      </div>
    </header>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col desktop-rail:lg:flex-row">
      {/* Skip navigation */}
      <a
        href="#main"
        className="
          sr-only
          focus:not-sr-only
          focus:fixed focus:left-4 focus:top-4 focus:z-50
          focus:rounded-lg
          focus:bg-primary
          focus:px-4 focus:py-2
          focus:text-primary-foreground
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-accent
        "
      >
        Skip to content
      </a>

      {/* Application navigation */}
      <Suspense fallback={null}>
        <AppNav />
      </Suspense>

      {/* Main application area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <GlobalToolbar />

        {/* Page content */}
        <main
          id="main"
          tabIndex={-1}
          className="
            min-w-0 flex-1
            scroll-mt-20
            px-4 py-6
            sm:px-6 sm:py-8
            lg:px-10 lg:py-10
          "
        >
          <div className="mx-auto w-full max-w-6xl">
            <Suspense fallback={<PageLoading />}>{children}</Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
