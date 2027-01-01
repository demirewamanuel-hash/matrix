import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  Clock3,
  ListChecks,
  type LucideIcon,
} from "lucide-react";

import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { formatRelativeDateTime } from "@/lib/utils/format";
import type {
  RecentActivityItem,
  RecentActivityKind,
} from "@/lib/gamification/dashboard-summary";

const ACTIVITY_ICONS: Record<RecentActivityKind, LucideIcon> = {
  topic: BookOpenCheck,
  exam: ClipboardCheck,
  questions: ListChecks,
  achievement: Award,
};

function ActivityIcon({ kind }: { kind: RecentActivityKind }) {
  const Icon = ACTIVITY_ICONS[kind];

  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg",
        kind === "achievement"
          ? "bg-accent/10 text-accent"
          : "bg-primary/10 text-primary",
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  );
}

type RecentActivityProps = {
  items: RecentActivityItem[];
  now: Date;
};

export function RecentActivity({ items, now }: RecentActivityProps) {
  return (
    <section aria-labelledby="activity-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="activity-heading"
          className="flex items-center gap-2 text-lg font-semibold text-foreground"
        >
          <Clock3 aria-hidden="true" className="size-5 text-muted" />
          Recent activity
        </h2>

        <span className="text-sm text-muted">Latest first</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-surface px-6 py-10 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-background text-muted">
            <BookOpen aria-hidden="true" className="size-5" />
          </span>

          <div className="space-y-1">
            <p className="font-semibold text-foreground">No activity yet</p>

            <p className="mx-auto max-w-sm text-pretty text-sm text-muted">
              Completed topics, answered questions, finished exams and unlocked
              achievements will appear here.
            </p>
          </div>

          <Link
            href="/study"
            className={cn(buttonClasses("primary"), "mt-1")}
          >
            Start studying
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 p-4">
              <ActivityIcon kind={item.kind} />

              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                  <h3 className="min-w-0 break-words text-sm font-semibold text-foreground">
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {item.title}
                      </Link>
                    ) : (
                      item.title
                    )}
                  </h3>

                  <time
                    dateTime={item.at}
                    className="shrink-0 text-xs text-muted"
                  >
                    {formatRelativeDateTime(item.at, now)}
                  </time>
                </div>

                <p className="mt-0.5 text-sm text-muted">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
